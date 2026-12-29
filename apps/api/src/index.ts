import "dotenv/config";
import express,{type Request,type Response,type NextFunction} from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {PrismaClient,Prisma} from "@prisma/client";
import {z} from "zod";
import {randomBytes} from "node:crypto";
import nodemailer from "nodemailer";
import PDFDocument from "pdfkit";
import multer from "multer";
import { inquiryConfirmation } from "./inquiry-confirmation.js";

const app=express(),db=new PrismaClient(),origin=process.env.WEB_ORIGIN||"http://localhost:3000";
app.use(helmet());app.use(cors({origin,credentials:true}));app.use(express.json({limit:"100kb"}));app.use(cookieParser());
app.use((req,res,next)=>{if(["POST","PUT","PATCH","DELETE"].includes(req.method)&&req.headers.origin&&req.headers.origin!==origin){res.status(403).json({error:"Disallowed origin"});return}next()});
const asyncRoute=(fn:(req:Request,res:Response)=>Promise<unknown>)=>(req:Request,res:Response,next:NextFunction)=>{Promise.resolve(fn(req,res)).catch(next)};
const secret=process.env.SESSION_SECRET||"";
const cookieName="eva_session";
type Session={uid:string;role:string;customRole?:boolean};
declare global {namespace Express {interface Request {admin?:Session}}}
function tokenSign(s:Session){if(!secret||secret.length<32)throw new Error("SESSION_SECRET must contain at least 32 characters");return jwt.sign(s,secret,{expiresIn:"12h"})}
const auth=asyncRoute(async(req,res)=>{const raw=req.cookies?.[cookieName];if(!raw){res.status(401).json({error:"Sign in required"});return}let payload:Session;try{payload=jwt.verify(raw,secret) as Session}catch{res.status(401).json({error:"Session expired"});return}const user=await db.user.findUnique({where:{id:payload.uid}});if(!user||!user.active){res.status(401).json({error:"Account inactive"});return}req.admin={uid:user.id,role:user.role};res.locals.authenticated=true;});
const secured=[async(req:Request,res:Response,next:NextFunction)=>{try{const raw=req.cookies?.[cookieName];if(!raw){res.status(401).json({error:"Sign in required"});return}const payload=jwt.verify(raw,secret) as Session;const user=await db.user.findUnique({where:{id:payload.uid}});if(!user?.active){res.status(401).json({error:"Account inactive"});return}if(user.role!=="SUPER_ADMIN"&&user.roleDefinitionId&&req.path.startsWith("/api/admin/")&&!req.path.startsWith("/api/admin/roles")){
 const role=await db.roleDefinition.findUnique({where:{id:user.roleDefinitionId},select:{active:true}});
 if(!role?.active){res.status(403).json({error:"Your assigned role is inactive"});return}
 const path=req.path.replace("/api/admin/","");
 const module=path.startsWith("leads")?"LEADS":path.startsWith("dashboard")?"DASHBOARD":path.startsWith("products")||path.startsWith("categories")?"PRODUCTS":path.startsWith("quotations")?"QUOTATIONS":path.startsWith("orders")?"ORDERS":path.startsWith("customers")?"CUSTOMERS":path.startsWith("tasks")?"FOLLOW_UPS":path.startsWith("reports")?"REPORTS":path.startsWith("users")?"USERS":path.startsWith("cms")?"CMS":path.startsWith("settings")?"SETTINGS":path.startsWith("communications")?"LEADS":path.startsWith("rfq")||path.startsWith("attachments")?"LEADS":null;
 const action=req.method==="GET"?"VIEW":req.method==="POST"?"CREATE":req.method==="DELETE"?"DELETE":"EDIT";
 if(!module){res.status(403).json({error:"No module permission is configured for this action"});return}
 if(module){const grant=await db.rolePermission.findUnique({where:{roleId_module_action:{roleId:user.roleDefinitionId,module,action}}});if(!grant){res.status(403).json({error:"Your role does not have "+action+" permission for "+module});return}}
 }
 req.admin={uid:user.id,role:user.role,customRole:Boolean(user.roleDefinitionId&&user.role!=="SUPER_ADMIN")};next()}catch{res.status(401).json({error:"Session expired"})}}];
const access=(roles:string[])=>[(req:Request,res:Response,next:NextFunction)=>{if(!req.admin||(!roles.includes(req.admin.role)&&req.admin.role!=="SUPER_ADMIN"&&(!req.admin.customRole||roles.every(role=>role==="SUPER_ADMIN")))){res.status(403).json({error:"Forbidden"});return}next()}];
function audit(req:Request,action:string,entity:string,id?:string){void db.auditLog.create({data:{actorId:req.admin?.uid,action,entity,entityId:id}})}
const stamp=(prefix:string)=>prefix+"-"+Date.now().toString(36).toUpperCase()+"-"+randomBytes(3).toString("hex").toUpperCase();
app.get("/health",(_req,res)=>res.json({ok:true,service:"eva-rubber-api"}));
const loginLimit=rateLimit({windowMs:15*60*1000,limit:8,standardHeaders:"draft-7",legacyHeaders:false,skipSuccessfulRequests:true,message:{error:"Too many failed sign-in attempts. Please wait and try again."}});
app.post("/api/auth/login",loginLimit,asyncRoute(async(req,res)=>{const parsed=z.object({email:z.string().email(),password:z.string().min(1)}).safeParse(req.body);if(!parsed.success){res.status(400).json({error:"Invalid login request"});return}const user=await db.user.findUnique({where:{email:parsed.data.email.toLowerCase()}});const valid=user?.active&&await bcrypt.compare(parsed.data.password,user.passwordHash);if(!valid){res.status(401).json({error:"Incorrect email or password"});return}res.cookie(cookieName,tokenSign({uid:user.id,role:user.role}),{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:12*3600*1000});res.json({user:{id:user.id,name:user.name,email:user.email,role:user.role}})}));
app.post("/api/auth/logout",(_req,res)=>{res.clearCookie(cookieName,{path:"/"});res.json({success:true})});
app.get("/api/auth/me",...secured,asyncRoute(async(req,res)=>{const user=await db.user.findUnique({where:{id:req.admin!.uid},select:{id:true,name:true,email:true,role:true}});res.json({user})}));
const rfqSchema=z.object({name:z.string().trim().min(2).max(120),company:z.string().trim().min(2).max(200),email:z.string().email().max(200),phone:z.string().trim().min(8).max(40),product:z.string().trim().min(2).max(200),quantity:z.string().trim().min(1).max(100),thickness:z.string().max(100).optional(),size:z.string().max(100).optional(),city:z.string().max(160).optional(),industry:z.string().max(120).optional(),message:z.string().max(3000).optional()});
const rfqLimit=rateLimit({windowMs:15*60*1000,limit:10,standardHeaders:"draft-7",legacyHeaders:false});
app.post("/api/rfq",rfqLimit,asyncRoute(async(req,res)=>{const parsed=rfqSchema.safeParse(req.body);if(!parsed.success){res.status(400).json({error:"Please check required fields.",details:parsed.error.flatten()});return}
const reference=stamp("RFQ");const leadReference=stamp("LEAD");
const saved=await db.$transaction(async(tx)=>{const rfq=await tx.rFQ.create({data:{...parsed.data,reference}});await tx.lead.create({data:{reference:leadReference,company:rfq.company,name:rfq.name,email:rfq.email,phone:rfq.phone,product:rfq.product,quantity:rfq.quantity,rfqId:rfq.id,source:"WEBSITE",events:{create:{type:"RFQ_CREATED",detail:"RFQ "+reference+" submitted"}}}});return rfq});
const confirmationEmail = await sendInquiryEmails(saved, false);
 res.status(201).json({reference:saved.reference,status:saved.status,confirmationEmail});
}));
async function sendEmail(m:{recipient:string;subject:string;text:string;html?:string;replyTo?:string;pdf?:Buffer}){const log=await db.emailLog.create({data:{recipient:m.recipient,subject:m.subject,status:"PENDING"}});if(!process.env.SMTP_HOST||!process.env.SMTP_PASS||!process.env.SMTP_USER){await db.emailLog.update({where:{id:log.id},data:{status:"NOT_CONFIGURED"}});return false}
try{const transporter=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||465),secure:process.env.SMTP_SECURE!=="false",connectionTimeout:7000,greetingTimeout:7000,socketTimeout:10000,auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}});await transporter.sendMail({from:process.env.SMTP_FROM_EMAIL||process.env.SMTP_USER,to:m.recipient,replyTo:m.replyTo,subject:m.subject,text:m.text,html:m.html,attachments:m.pdf?[{filename:"quotation.pdf",content:m.pdf}]:[]});await db.emailLog.update({where:{id:log.id},data:{status:"SENT"}});return true}catch(err){await db.emailLog.update({where:{id:log.id},data:{status:"FAILED",error:String(err).slice(0,300)}});throw err}}

async function sendInquiryEmails(inquiry:{reference:string;company:string;name:string;email:string;phone:string;product:string;quantity:string}, hasAttachment:boolean) {
 const inbox=process.env.INQUIRY_NOTIFICATION_EMAIL||"info@webgramitsolution.com";
 const details=[inquiry.reference,inquiry.company,inquiry.name,inquiry.email,inquiry.phone,inquiry.product,inquiry.quantity];
 if(hasAttachment)details.push("Attachment uploaded in CRM");
 const [confirmation, notification]=await Promise.allSettled([
  sendEmail({recipient:inquiry.email,replyTo:inbox,...inquiryConfirmation(inquiry)}),
  sendEmail({recipient:inbox,replyTo:inquiry.email,subject:"New B2B inquiry "+inquiry.reference,text:details.join("\n")}),
 ]);
 if(confirmation.status==="rejected")console.error("Inquiry confirmation failed",inquiry.reference);
 if(notification.status==="rejected")console.error("Inquiry notification failed",inquiry.reference);
 return confirmation.status==="fulfilled"&&confirmation.value ? "sent" : "unavailable";
}

// RFQ attachments are stored privately in MySQL; public responses never expose their content.
const uploads=multer({storage:multer.memoryStorage(),limits:{fileSize:10*1024*1024,files:1},fileFilter:(_request,file,cb)=>{
 const ext=(file.originalname.split(".").pop()||"").toLowerCase();
 const allow=({"pdf":"application/pdf","doc":"application/msword","docx":"application/vnd.openxmlformats-officedocument.wordprocessingml.document","jpg":"image/jpeg","jpeg":"image/jpeg","png":"image/png"} as Record<string,string>)[ext];
 cb(null,Boolean(allow&&allow===file.mimetype));
}});
app.post("/api/rfq-with-file",rfqLimit,uploads.single("file"),asyncRoute(async(req,res)=>{
 const parsed=rfqSchema.safeParse(req.body);
 if(!parsed.success){res.status(400).json({error:"Please check the required fields",details:parsed.error.flatten()});return}
 if(!req.file){res.status(400).json({error:"Please attach a valid PDF, DOC, DOCX, JPG or PNG file"});return}
 const reference=stamp("RFQ");
 const saved=await db.$transaction(async(tx)=>{
  const rfq=await tx.rFQ.create({data:{...parsed.data,reference}});
  await tx.rFQAttachment.create({data:{rfqId:rfq.id,filename:req.file!.originalname.replace(/[\\/\r\n"]/g,"_").slice(0,200),mimeType:req.file!.mimetype,byteSize:req.file!.size,content:Uint8Array.from(req.file!.buffer)}});
  await tx.lead.create({data:{reference:stamp("LEAD"),company:rfq.company,name:rfq.name,email:rfq.email,phone:rfq.phone,product:rfq.product,quantity:rfq.quantity,rfqId:rfq.id,source:"WEBSITE",events:{create:{type:"RFQ_CREATED",detail:"RFQ "+reference+" submitted with attachment"}}}});
  return rfq;
 });
 const confirmationEmail = await sendInquiryEmails(saved, true);
 res.status(201).json({reference:saved.reference,status:saved.status,confirmationEmail});
}));
app.get("/api/admin/rfq/:id/attachments",...secured,asyncRoute(async(req,res)=>{
 res.json(await db.rFQAttachment.findMany({where:{rfqId:String(req.params.id)},select:{id:true,filename:true,mimeType:true,byteSize:true,createdAt:true}}))
}));
app.get("/api/admin/rfq/attachments/:id/download",...secured,asyncRoute(async(req,res)=>{
 const found=await db.rFQAttachment.findUnique({where:{id:String(req.params.id)}});
 if(!found){res.status(404).json({error:"Attachment not found"});return}
 res.setHeader("Cache-Control","private, no-store");
 res.setHeader("Content-Type",found.mimeType);
 res.setHeader("Content-Disposition",'attachment; filename="'+found.filename.replace(/[\r\n"\\]/g,"_")+'"');
 res.send(Buffer.from(found.content));
}));
app.get("/api/products",asyncRoute(async(req,res)=>{const slug=typeof req.query.category==="string"?req.query.category:undefined;res.json(await db.product.findMany({where:{published:true,...(slug?{category:{slug}}:{})},include:{category:true,imageFiles:{orderBy:{sortOrder:"asc"},select:{id:true,filename:true,mimeType:true,sortOrder:true}}},orderBy:{createdAt:"desc"},take:100}))}));
app.get("/api/products/:slug",asyncRoute(async(req,res)=>{const product=await db.product.findUnique({where:{slug:String(req.params.slug)},include:{category:true,imageFiles:{orderBy:{sortOrder:"asc"},select:{id:true,filename:true,mimeType:true,sortOrder:true}}}});if(!product||!product.published){res.status(404).json({error:"Product not found"});return}res.json(product)}));
app.get("/api/admin/dashboard",...secured,asyncRoute(async(_req,res)=>{const [leads,rfqs,customers,quotations,orders,tasks,latest]=await Promise.all([db.lead.count(),db.rFQ.count(),db.customer.count(),db.quotation.count(),db.order.count(),db.task.count({where:{status:"OPEN"}}),db.lead.findMany({orderBy:{createdAt:"desc"},take:8})]);const [bySource,byStatus]=await Promise.all([db.lead.groupBy({by:["source"],_count:{_all:true}}),db.lead.groupBy({by:["status"],_count:{_all:true}})]);res.json({leads,rfqs,customers,quotations,orders,tasks,latest,bySource,byStatus})}));
app.get("/api/admin/leads",...secured,asyncRoute(async(req,res)=>{const status=typeof req.query.status==="string"?req.query.status:undefined;res.json(await db.lead.findMany({where:status?{status}:undefined,orderBy:{createdAt:"desc"},take:200,include:{assignedTo:{select:{id:true,name:true}},rfq:true}}))}));
app.post("/api/admin/leads",...secured,...access(["SALES_MANAGER","SALES"]),asyncRoute(async(req,res)=>{const parsed=z.object({company:z.string().min(2),name:z.string().min(2),email:z.string().email().optional(),phone:z.string().optional(),product:z.string().optional(),quantity:z.string().optional(),source:z.enum(["MANUAL","INDIAMART","EMAIL","WHATSAPP"]).default("MANUAL")}).safeParse(req.body);if(!parsed.success){res.status(400).json({error:"Invalid lead"});return}const item=await db.lead.create({data:{...parsed.data,reference:stamp("LEAD"),events:{create:{type:"CREATED",detail:"Lead created manually"}}}});audit(req,"CREATE","LEAD",item.id);res.status(201).json(item)}));
const stages=["NEW","CONTACTED","QUALIFIED","QUOTATION_SENT","NEGOTIATION","WON","LOST"];
app.patch("/api/admin/leads/:id",...secured,...access(["SALES_MANAGER","SALES"]),asyncRoute(async(req,res)=>{const parsed=z.object({status:z.enum(stages as [string,...string[]]).optional(),priority:z.enum(["LOW","MEDIUM","HIGH"]).optional(),notes:z.string().max(5000).optional(),assignedToId:z.string().nullable().optional()}).safeParse(req.body);if(!parsed.success){res.status(400).json({error:"Invalid update"});return}if(parsed.data.status==="LOST"&&!req.body.lossReason){res.status(400).json({error:"A lost reason is required"});return}const updated=await db.$transaction(async(tx)=>{const old=await tx.lead.findUniqueOrThrow({where:{id:String(req.params.id)}});const now=await tx.lead.update({where:{id:old.id},data:parsed.data});if(old.status!==now.status)await tx.leadActivity.create({data:{leadId:now.id,type:"STATUS_CHANGE",detail:old.status+" → "+now.status+(req.body.lossReason?" ("+String(req.body.lossReason).slice(0,300)+")":""),actorId:req.admin?.uid}});return now});audit(req,"UPDATE","LEAD",updated.id);res.json(updated)}));
app.get("/api/admin/categories",...secured,asyncRoute(async(_req,res)=>res.json(await db.category.findMany({orderBy:{name:"asc"}}))));
app.post("/api/admin/categories",...secured,...access(["PRODUCT_MANAGER"]),asyncRoute(async(req,res)=>{
 const parsed=z.object({name:z.string().trim().min(2).max(100),slug:z.string().regex(/^[a-z0-9-]+$/)}).safeParse(req.body);
 if(!parsed.success){res.status(400).json({error:"Please enter a valid category name and slug"});return}
 const category=await db.category.create({data:parsed.data});audit(req,"CREATE","CATEGORY",category.id);res.status(201).json(category)
}));
app.get("/api/admin/products",...secured,asyncRoute(async(_req,res)=>res.json(await db.product.findMany({include:{category:true,imageFiles:{select:{id:true,filename:true,sortOrder:true}}},orderBy:{updatedAt:"desc"}}))));
const productSchema=z.object({name:z.string().min(2).max(200),slug:z.string().regex(/^[a-z0-9-]+$/),description:z.string().default(""),sku:z.string().nullable().optional(),categoryId:z.string().nullable().optional(),published:z.boolean().default(false),price:z.number().nonnegative().nullable().optional(),specifications:z.record(z.string(),z.unknown()).optional()});
app.post("/api/admin/products",...secured,...access(["PRODUCT_MANAGER"]),asyncRoute(async(req,res)=>{const parsed=productSchema.safeParse(req.body);if(!parsed.success){res.status(400).json({error:"Invalid product",issues:parsed.error.flatten()});return}if(parsed.data.published&&!parsed.data.categoryId){res.status(400).json({error:"Select a product category before publishing"});return}if(["eva-sheets","rubber-sheets","category"].includes(parsed.data.slug)){res.status(400).json({error:"Choose a product slug different from the category URL"});return}if(parsed.data.categoryId&&!await db.category.findUnique({where:{id:parsed.data.categoryId},select:{id:true}})){res.status(400).json({error:"Product category does not exist"});return}const item=await db.product.create({data:{...parsed.data,specifications:parsed.data.specifications as Prisma.InputJsonValue|undefined}});audit(req,"CREATE","PRODUCT",item.id);res.status(201).json(item)}));
app.put("/api/admin/products/:id",...secured,...access(["PRODUCT_MANAGER"]),asyncRoute(async(req,res)=>{const parsed=productSchema.safeParse(req.body);if(!parsed.success){res.status(400).json({error:"Invalid product"});return}if(parsed.data.published&&!parsed.data.categoryId){res.status(400).json({error:"Select a product category before publishing"});return}if(["eva-sheets","rubber-sheets","category"].includes(parsed.data.slug)){res.status(400).json({error:"Choose a product slug different from the category URL"});return}if(parsed.data.categoryId&&!await db.category.findUnique({where:{id:parsed.data.categoryId},select:{id:true}})){res.status(400).json({error:"Product category does not exist"});return}const item=await db.product.update({where:{id:String(req.params.id)},data:{...parsed.data,specifications:parsed.data.specifications as Prisma.InputJsonValue|undefined}});audit(req,"UPDATE","PRODUCT",item.id);res.json(item)}));
app.delete("/api/admin/products/:id",...secured,...access(["PRODUCT_MANAGER"]),asyncRoute(async(req,res)=>{await db.product.delete({where:{id:String(req.params.id)}});audit(req,"DELETE","PRODUCT",String(req.params.id));res.json({success:true})}));
const imageUpload=multer({storage:multer.memoryStorage(),limits:{fileSize:5*1024*1024,files:6},fileFilter:(_r,file,cb)=>{const types=new Set(["image/jpeg","image/png","image/webp"]);cb(null,types.has(file.mimetype))}});
app.post("/api/admin/products/:id/images",...secured,...access(["PRODUCT_MANAGER"]),imageUpload.array("images",6),asyncRoute(async(req,res)=>{
 const productId=String(req.params.id);
 const exists=await db.product.findUnique({where:{id:productId},select:{id:true}});
 if(!exists){res.status(404).json({error:"Product not found"});return}
 const files=(req.files as Express.Multer.File[]|undefined)||[];
 if(!files.length){res.status(400).json({error:"Attach JPEG, PNG or WEBP files under 5 MB"});return}
 const current=await db.productImage.count({where:{productId}});if(current+files.length>12){res.status(400).json({error:"Maximum 12 product images"});return}
 const saved=await db.$transaction(files.map((file,index)=>db.productImage.create({data:{productId,filename:file.originalname.replace(/[\\/\r\n"]/g,"_").slice(0,200),mimeType:file.mimetype,content:Uint8Array.from(file.buffer),byteSize:file.size,sortOrder:current+index},select:{id:true,filename:true,sortOrder:true}})));
 audit(req,"UPLOAD","PRODUCT_IMAGE",productId);res.status(201).json(saved)
}));
app.get("/api/products/images/:id",asyncRoute(async(req,res)=>{
 const image=await db.productImage.findUnique({where:{id:String(req.params.id)},include:{product:{select:{published:true}}}});
 if(!image||!image.product.published){res.status(404).json({error:"Image not available"});return}
 res.setHeader("Content-Type",image.mimeType);
 res.setHeader("Cache-Control","public, max-age=86400");
 res.setHeader("X-Content-Type-Options","nosniff");
 res.send(Buffer.from(image.content));
}));
app.get("/api/admin/products/images/:id",...secured,asyncRoute(async(req,res)=>{
 const image=await db.productImage.findUnique({where:{id:String(req.params.id)}});
 if(!image){res.status(404).json({error:"Image not available"});return}
 res.setHeader("Content-Type",image.mimeType);
 res.setHeader("Cache-Control","private, no-store");
 res.setHeader("X-Content-Type-Options","nosniff");
 res.send(Buffer.from(image.content));
}));
app.delete("/api/admin/products/images/:id",...secured,...access(["PRODUCT_MANAGER"]),asyncRoute(async(req,res)=>{const id=String(req.params.id);await db.productImage.delete({where:{id}});audit(req,"DELETE","PRODUCT_IMAGE",id);res.json({success:true})}));
app.get("/api/admin/customers",...secured,asyncRoute(async(_req,res)=>res.json(await db.customer.findMany({orderBy:{createdAt:"desc"},take:200}))));
app.post("/api/admin/customers",...secured,...access(["SALES_MANAGER","SALES"]),asyncRoute(async(req,res)=>{const parsed=z.object({company:z.string().min(2),contactName:z.string().min(2),email:z.string().email().optional(),phone:z.string().optional(),gstin:z.string().optional(),address:z.string().optional()}).safeParse(req.body);if(!parsed.success){res.status(400).json({error:"Invalid customer"});return}const item=await db.customer.create({data:parsed.data});audit(req,"CREATE","CUSTOMER",item.id);res.status(201).json(item)}));
app.get("/api/admin/tasks",...secured,asyncRoute(async(_req,res)=>res.json(await db.task.findMany({orderBy:{createdAt:"desc"},take:200}))));
app.post("/api/admin/tasks",...secured,...access(["SALES_MANAGER","SALES"]),asyncRoute(async(req,res)=>{const parsed=z.object({title:z.string().min(2),description:z.string().optional(),dueAt:z.string().datetime().optional(),leadId:z.string().optional()}).safeParse(req.body);if(!parsed.success){res.status(400).json({error:"Invalid task"});return}const item=await db.task.create({data:{title:parsed.data.title,description:parsed.data.description,dueAt:parsed.data.dueAt?new Date(parsed.data.dueAt):undefined,leadId:parsed.data.leadId}});audit(req,"CREATE","TASK",item.id);res.status(201).json(item)}));
app.patch("/api/admin/tasks/:id",...secured,...access(["SALES_MANAGER","SALES"]),asyncRoute(async(req,res)=>{const parsed=z.object({status:z.enum(["OPEN","DONE","CANCELLED"])}).safeParse(req.body);if(!parsed.success){res.status(400).json({error:"Invalid status"});return}res.json(await db.task.update({where:{id:String(req.params.id)},data:parsed.data}))}));
app.get("/api/admin/orders",...secured,asyncRoute(async(_req,res)=>res.json(await db.order.findMany({orderBy:{createdAt:"desc"},include:{customer:true,quotation:true}}))));
app.get("/api/admin/quotations",...secured,asyncRoute(async(_req,res)=>res.json(await db.quotation.findMany({orderBy:{createdAt:"desc"},include:{items:true,lead:true,customer:true}}))));
const quotationSchema=z.object({leadId:z.string().optional(),customerId:z.string().optional(),notes:z.string().max(5000).optional(),taxRate:z.number().min(0).max(100).default(0),shipping:z.number().min(0).default(0),items:z.array(z.object({description:z.string().min(2),quantity:z.number().positive(),unit:z.string().min(1),unitPrice:z.number().min(0),discount:z.number().min(0).default(0)})).min(1)});
app.post("/api/admin/quotations",...secured,...access(["SALES_MANAGER","SALES"]),asyncRoute(async(req,res)=>{const parsed=quotationSchema.safeParse(req.body);if(!parsed.success){res.status(400).json({error:"Invalid quotation",details:parsed.error.flatten()});return}const data=parsed.data;const lines=data.items.map(i=>{const gross=new Prisma.Decimal(i.quantity).mul(i.unitPrice);const total=Prisma.Decimal.max(0,gross.minus(i.discount));return {...i,total}});const subtotal=lines.reduce((s,i)=>s.plus(i.total),new Prisma.Decimal(0));const taxTotal=subtotal.mul(data.taxRate).div(100).toDecimalPlaces(2);const total=subtotal.plus(taxTotal).plus(data.shipping);const record=await db.quotation.create({data:{number:stamp("QT"),leadId:data.leadId,customerId:data.customerId,notes:data.notes,taxRate:data.taxRate,shipping:data.shipping,subtotal,taxTotal,total,items:{create:lines}} ,include:{items:true}});audit(req,"CREATE","QUOTATION",record.id);res.status(201).json(record)}));
async function makePDF(id:string){const q=await db.quotation.findUnique({where:{id},include:{items:true,customer:true,lead:true}});if(!q) return null;return new Promise<Buffer>((resolve,reject)=>{const doc=new PDFDocument({size:"A4",margin:48});const chunks:Buffer[]=[];doc.on("data",(c:Buffer)=>chunks.push(c));doc.on("end",()=>resolve(Buffer.concat(chunks)));doc.on("error",reject);doc.fontSize(22).fillColor("#0a3765").text("EVA & RUBBER SHEET SOLUTIONS");doc.moveDown().fontSize(13).fillColor("#333").text("B2B QUOTATION  "+q.number);doc.fontSize(10).text("Date: "+q.createdAt.toISOString().slice(0,10)).text("Buyer: "+(q.customer?.company||q.lead?.company||"Buyer"));doc.moveDown();q.items.forEach((i,n)=>{doc.text((n+1)+". "+i.description+" | Qty: "+i.quantity+" "+i.unit+" | Rate: "+i.unitPrice+" | Total: "+i.total);doc.moveDown(.4)});doc.moveDown().text("Subtotal: INR "+q.subtotal).text("Tax: INR "+q.taxTotal).text("Freight: INR "+q.shipping).fontSize(14).text("TOTAL: INR "+q.total);doc.moveDown().fontSize(10).text("Quotation subject to approval. Confirm company identity, tax details and payment terms before sending to buyer.");if(q.notes)doc.text("Notes: "+q.notes);doc.end()})}
app.get("/api/admin/quotations/:id/pdf",...secured,asyncRoute(async(req,res)=>{const pdf=await makePDF(String(req.params.id));if(!pdf){res.status(404).json({error:"Not found"});return}res.type("application/pdf").setHeader("Content-Disposition","inline; filename=quotation.pdf");res.send(pdf)}));
app.post("/api/admin/quotations/:id/send",...secured,...access(["SALES_MANAGER","SALES"]),asyncRoute(async(req,res)=>{const q=await db.quotation.findUnique({where:{id:String(req.params.id)},include:{lead:true,customer:true}});if(!q){res.status(404).json({error:"Not found"});return}const recipient=q.customer?.email||q.lead?.email;if(!recipient){res.status(400).json({error:"No buyer email on this quotation"});return}const pdf=await makePDF(q.id);const delivered=await sendEmail({recipient,subject:"Quotation "+q.number,text:"Please find the attached quotation. Reply to discuss any details.",pdf:pdf||undefined});if(!delivered){res.status(503).json({error:"SMTP not configured"});return}await db.quotation.update({where:{id:q.id},data:{status:"SENT"}});audit(req,"SEND","QUOTATION",q.id);res.json({sent:true})}));
app.post("/api/admin/quotations/:id/convert",...secured,...access(["SALES_MANAGER"]),asyncRoute(async(req,res)=>{const q=await db.quotation.findUnique({where:{id:String(req.params.id)}});if(!q){res.status(404).json({error:"Quotation not found"});return}if(q.status!=="ACCEPTED"){res.status(400).json({error:"Mark quotation ACCEPTED before converting"});return}const order=await db.order.create({data:{number:stamp("ORD"),quotationId:q.id,customerId:q.customerId,total:q.total}}).catch((e:unknown)=>{if(e instanceof Prisma.PrismaClientKnownRequestError&&e.code==="P2002")return null;throw e});if(!order){res.status(409).json({error:"Already converted"});return}audit(req,"CREATE","ORDER",order.id);res.status(201).json(order)}));
app.patch("/api/admin/quotations/:id/status",...secured,...access(["SALES_MANAGER"]),asyncRoute(async(req,res)=>{const parsed=z.object({status:z.enum(["DRAFT","SENT","ACCEPTED","REJECTED"])}).safeParse(req.body);if(!parsed.success){res.status(400).json({error:"Invalid status"});return}res.json(await db.quotation.update({where:{id:String(req.params.id)},data:parsed.data}))}));
app.patch("/api/admin/orders/:id",...secured,...access(["SALES_MANAGER"]),asyncRoute(async(req,res)=>{const parsed=z.object({status:z.enum(["CONFIRMED","PROCESSING","READY_FOR_DISPATCH","DISPATCHED","DELIVERED","CANCELLED"])}).safeParse(req.body);if(!parsed.success){res.status(400).json({error:"Invalid status"});return}res.json(await db.order.update({where:{id:String(req.params.id)},data:parsed.data}))}));
const permissionModules=["DASHBOARD","LEADS","PIPELINE","QUOTATIONS","ORDERS","CUSTOMERS","PRODUCTS","FOLLOW_UPS","REPORTS","USERS","SETTINGS","CMS"];
const permissionActions=["VIEW","CREATE","EDIT","DELETE","EXPORT","APPROVE"];
app.get("/api/admin/roles",...secured,...access(["SUPER_ADMIN"]),asyncRoute(async(_req,res)=>{
 res.json(await db.roleDefinition.findMany({include:{permissions:{select:{module:true,action:true}},users:{select:{id:true,name:true,email:true,active:true}}},orderBy:{name:"asc"}}))
}));
const roleSchema=z.object({name:z.string().trim().min(2).max(80),description:z.string().max(250).default(""),active:z.boolean().default(true),permissions:z.array(z.object({module:z.enum(permissionModules as [string,...string[]]),action:z.enum(permissionActions as [string,...string[]])})).max(100)});
app.post("/api/admin/roles",...secured,...access(["SUPER_ADMIN"]),asyncRoute(async(req,res)=>{
 const parsed=roleSchema.safeParse(req.body);if(!parsed.success){res.status(400).json({error:"Invalid role settings",details:parsed.error.flatten()});return}
 const p=parsed.data;const uniq=[...new Map(p.permissions.map(x=>[x.module+"|"+x.action,x])).values()];
 const record=await db.roleDefinition.create({data:{name:p.name,description:p.description,active:p.active,permissions:{create:uniq}},include:{permissions:true}});audit(req,"CREATE","ROLE",record.id);res.status(201).json(record)
}));
app.put("/api/admin/roles/:id",...secured,...access(["SUPER_ADMIN"]),asyncRoute(async(req,res)=>{
 const parsed=roleSchema.safeParse(req.body);if(!parsed.success){res.status(400).json({error:"Invalid role settings"});return}
 const id=String(req.params.id),p=parsed.data,uniq=[...new Map(p.permissions.map(x=>[x.module+"|"+x.action,x])).values()];
 const record=await db.$transaction(async(tx)=>{await tx.rolePermission.deleteMany({where:{roleId:id}});return tx.roleDefinition.update({where:{id},data:{name:p.name,description:p.description,active:p.active,permissions:{create:uniq}},include:{permissions:true}})});
 audit(req,"UPDATE","ROLE",record.id);res.json(record)
}));
app.patch("/api/admin/users/:id/role-definition",...secured,...access(["SUPER_ADMIN"]),asyncRoute(async(req,res)=>{
 const parsed=z.object({roleDefinitionId:z.string().nullable()}).safeParse(req.body);if(!parsed.success){res.status(400).json({error:"Invalid role selection"});return}
 if(req.admin?.uid===String(req.params.id)){res.status(400).json({error:"You cannot change your own custom-role assignment"});return}
 const roleId=parsed.data.roleDefinitionId;if(roleId){const selected=await db.roleDefinition.findFirst({where:{id:roleId,active:true}});if(!selected){res.status(400).json({error:"Role not found or inactive"});return}}
 const user=await db.user.update({where:{id:String(req.params.id)},data:{roleDefinitionId:roleId},select:{id:true,email:true,roleDefinitionId:true}});audit(req,"ASSIGN_ROLE","USER",user.id);res.json(user)
}));
app.get("/api/admin/users",...secured,...access(["SALES_MANAGER"]),asyncRoute(async(_req,res)=>res.json(await db.user.findMany({select:{id:true,name:true,email:true,role:true,roleDefinitionId:true,active:true,createdAt:true}}))));
app.post("/api/admin/users",...secured,...access(["SUPER_ADMIN"]),asyncRoute(async(req,res)=>{const parsed=z.object({name:z.string().min(2),email:z.string().email(),password:z.string().min(12),role:z.enum(["SUPER_ADMIN","SALES_MANAGER","SALES","PRODUCT_MANAGER","VIEWER"])}).safeParse(req.body);if(!parsed.success){res.status(400).json({error:"Invalid user"});return}const {password,...rest}=parsed.data;const item=await db.user.create({data:{...rest,email:rest.email.toLowerCase(),passwordHash:await bcrypt.hash(password,12)}});audit(req,"CREATE","USER",item.id);res.status(201).json({id:item.id,email:item.email,name:item.name,role:item.role})}));
app.get("/api/admin/cms",...secured,asyncRoute(async(_req,res)=>res.json(await db.cmsEntry.findMany())));
app.put("/api/admin/cms/:key",...secured,...access(["PRODUCT_MANAGER"]),asyncRoute(async(req,res)=>{const value=z.unknown().parse(req.body.value);const item=await db.cmsEntry.upsert({where:{key:String(req.params.key)},update:{value:value as Prisma.InputJsonValue},create:{key:String(req.params.key),value:value as Prisma.InputJsonValue}});audit(req,"UPDATE","CMS",item.id);res.json(item)}));

const sendLimit=rateLimit({windowMs:3600*1000,limit:20,standardHeaders:"draft-7",legacyHeaders:false});
app.get("/api/admin/communications",...secured,asyncRoute(async(_req,res)=>{
 const [logs,leads,totalSent,totalFailed]=await Promise.all([
 db.emailLog.findMany({orderBy:{createdAt:"desc"},take:60,select:{id:true,recipient:true,subject:true,status:true,error:true,createdAt:true}}),
 db.lead.findMany({orderBy:{createdAt:"desc"},take:80,select:{id:true,reference:true,name:true,company:true,email:true,phone:true,product:true,status:true,source:true}}),
 db.emailLog.count({where:{status:"SENT"}}),db.emailLog.count({where:{status:"FAILED"}})
 ]);
 res.json({logs,leads,metrics:{sent:totalSent,failed:totalFailed,total:logs.length},smtpConfigured:Boolean(process.env.SMTP_HOST&&process.env.SMTP_USER&&process.env.SMTP_PASS),whatsappApiConfigured:false})
}));
app.post("/api/admin/communications/send-email",...secured,...access(["SALES_MANAGER","SALES"]),sendLimit,asyncRoute(async(req,res)=>{
 const parsed=z.object({recipient:z.string().email().max(250),subject:z.string().trim().min(3).max(200),message:z.string().trim().min(5).max(5000)}).safeParse(req.body);
 if(!parsed.success){res.status(400).json({error:"Enter recipient, subject and email body"});return}
 if(!process.env.SMTP_PASS){res.status(503).json({error:"SMTP password is not configured on the backend server"});return}
 const sent=await sendEmail({recipient:parsed.data.recipient,subject:parsed.data.subject,text:parsed.data.message});
 if(!sent){res.status(503).json({error:"SMTP is unavailable"});return}
 audit(req,"SEND_EMAIL","COMMUNICATION");res.json({success:true})
}));
app.get("/api/admin/settings",...secured,asyncRoute(async(_req,res)=>{
 const entries=await db.cmsEntry.findMany({where:{key:{startsWith:"business_"}}});
 const profile=Object.fromEntries(entries.map(x=>[x.key,x.value]));
 res.json({profile,integrations:{smtp:{status:process.env.SMTP_PASS&&process.env.SMTP_HOST?"CONFIGURED":"NOT_CONFIGURED"},indiamart:{status:"PENDING_API"},zoho:{status:"PENDING_API"},whatsapp:{status:"PENDING_API"}},security:{sessionCookieHttpOnly:true,rolePermissions:true},backup:{status:"Managed in Hostinger"}});
}));
app.put("/api/admin/settings",...secured,...access(["SUPER_ADMIN"]),asyncRoute(async(req,res)=>{
 const parsed=z.object({company:z.string().trim().min(2).max(180),contactEmail:z.string().email().max(180),phone:z.string().max(40).optional(),address:z.string().max(500).optional(),website:z.string().url().max(250).optional(),timezone:z.string().max(80).optional()}).safeParse(req.body);
 if(!parsed.success){res.status(400).json({error:"Invalid business profile settings"});return}
 const entries=Object.entries(parsed.data).map(([k,v])=>({key:"business_"+k,value:String(v||"")}));
 await db.$transaction(entries.map(x=>db.cmsEntry.upsert({where:{key:x.key},update:{value:x.value},create:{key:x.key,value:x.value}})));
 audit(req,"UPDATE","SETTINGS");res.json({success:true})
}));
app.get("/api/admin/reports",...secured,asyncRoute(async(_req,res)=>{
 const since=new Date(Date.now()-30*86400000);
 const [byStatus,bySource,byProduct,totalLeads,totalQuotes,totalOrders,revenue,quotesByStatus,ordersByStatus,leadTimeline]=await Promise.all([
 db.lead.groupBy({by:["status"],_count:{_all:true}}),
 db.lead.groupBy({by:["source"],_count:{_all:true}}),
 db.lead.groupBy({by:["product"],_count:{_all:true},orderBy:{_count:{product:"desc"}},take:8}),
 db.lead.count(),db.quotation.count(),db.order.count(),
 db.order.aggregate({_sum:{total:true},where:{status:{not:"CANCELLED"}}}),
 db.quotation.groupBy({by:["status"],_count:{_all:true}}),
 db.order.groupBy({by:["status"],_count:{_all:true}}),
 db.lead.findMany({where:{createdAt:{gte:since}},select:{createdAt:true}})
 ]);
 const daily=Array.from({length:30},(_,i)=>{const date=new Date(since.getTime()+i*86400000).toISOString().slice(0,10);return {date,count:leadTimeline.filter(l=>l.createdAt.toISOString().slice(0,10)===date).length}});
 res.json({byStatus,bySource,byProduct,totalLeads,totalQuotes,totalOrders,totalRevenue:Number(revenue._sum.total||0),quotesByStatus,ordersByStatus,conversionRate:totalLeads?Math.round(totalOrders/totalLeads*1000)/10:0,daily});
}));
app.use((err:unknown,_req:Request,res:Response,_next:NextFunction)=>{console.error("API error",err instanceof Error?err.message:"Unknown");if(err instanceof Prisma.PrismaClientKnownRequestError&&err.code==="P2025"){res.status(404).json({error:"Record not found"});return}if(err instanceof Prisma.PrismaClientKnownRequestError&&err.code==="P2002"){res.status(409).json({error:"Duplicate record"});return}res.status(500).json({error:"Internal server error"})});
async function bootstrap(){if(!process.env.ADMIN_BOOTSTRAP_EMAIL||!process.env.ADMIN_BOOTSTRAP_PASSWORD)return;const count=await db.user.count();if(count>0)return;const password=process.env.ADMIN_BOOTSTRAP_PASSWORD;if(password.length<12)throw new Error("Bootstrap password must have at least 12 characters");const hash=await bcrypt.hash(password,12);await db.user.create({data:{name:"Administrator",email:process.env.ADMIN_BOOTSTRAP_EMAIL.toLowerCase(),passwordHash:hash,role:"SUPER_ADMIN"}});console.log("Initial admin account created; remove bootstrap password from runtime configuration")}
async function ensureCatalogueCategories(){
 const categories=[
  ["eva-sheets","EVA Sheets"], ["rubber-sheets","Rubber Sheets"],
  ["eva-co-polymer-sheets","EVA Co-Polymer Sheets"], ["nitrile-rubber-sheets","Nitrile Rubber Sheets"],
  ["anti-skid-rubber-sheets","Anti-Skid Rubber Sheets"], ["custom-cut-sheets","Custom Cut Sheets"],
 ];
 await db.category.createMany({data:categories.map(([slug,name])=>({slug,name})),skipDuplicates:true});
}
const port=Number(process.env.PORT||process.env.API_PORT||4000);bootstrap().then(ensureCatalogueCategories).then(()=>app.listen(port,()=>console.log("EVA API on "+port))).catch(e=>{console.error("Failed to start",e);process.exit(1)});
