import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import {PrismaClient} from "@prisma/client";
import {z} from "zod";
import {randomBytes} from "node:crypto";
import nodemailer from "nodemailer";
const app=express();const db=new PrismaClient();
app.use(helmet());app.use(cors({origin:process.env.WEB_ORIGIN||"http://localhost:3000"}));app.use(express.json({limit:"50kb"}));
app.get("/health",(_req,res)=>res.json({ok:true,service:"eva-rubber-api"}));
const rfqSchema=z.object({name:z.string().trim().min(2).max(120),company:z.string().trim().min(2).max(200),email:z.string().email().max(200),phone:z.string().trim().min(8).max(40),product:z.string().trim().min(2).max(200),quantity:z.string().trim().min(1).max(100),thickness:z.string().max(100).optional(),size:z.string().max(100).optional(),city:z.string().max(160).optional(),industry:z.string().max(120).optional(),message:z.string().max(3000).optional()});
const limiter=rateLimit({windowMs:15*60*1000,limit:12,standardHeaders:"draft-7",legacyHeaders:false});
app.post("/api/rfq",limiter,async(req,res)=>{const parsed=rfqSchema.safeParse(req.body);if(!parsed.success){res.status(400).json({error:"Please check required fields.",details:parsed.error.flatten()});return}try{const reference="RFQ-"+Date.now().toString(36).toUpperCase()+"-"+randomBytes(3).toString("hex").toUpperCase();const rfq=await db.rFQ.create({data:{...parsed.data,reference}});res.status(201).json({reference:rfq.reference,status:rfq.status});void sendNotification(rfq).catch(error=>console.error("RFQ email notification failed",error instanceof Error?error.message:"Unknown error"));}catch(error){console.error("RFQ persistence failed",error instanceof Error?error.message:"Unknown error");res.status(500).json({error:"Unable to save inquiry. Please retry."})}});
async function sendNotification(rfq:{reference:string;name:string;company:string;email:string;phone:string;product:string;quantity:string}){if(!process.env.SMTP_HOST||!process.env.SMTP_PASS||!process.env.SMTP_USER){console.info("SMTP not configured; RFQ saved to database only.");return}const transport=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||465),secure:process.env.SMTP_SECURE!=="false",auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}});await transport.sendMail({from:process.env.SMTP_FROM_EMAIL||process.env.SMTP_USER,to:process.env.INQUIRY_NOTIFICATION_EMAIL||process.env.SMTP_USER,replyTo:rfq.email,subject:"New B2B RFQ: "+rfq.reference,text:[rfq.reference,"Company: "+rfq.company,"Name: "+rfq.name,"Email: "+rfq.email,"Phone: "+rfq.phone,"Product: "+rfq.product,"Quantity: "+rfq.quantity].join("\n")})}
const port=Number(process.env.API_PORT||4000);app.listen(port,()=>console.log("EVA API listening on "+port));
