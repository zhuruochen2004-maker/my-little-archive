import {getStore} from "@netlify/blobs";
import {getUser} from "@netlify/identity";
export default async (req)=>{
  try{
    const user=await getUser(), allowed=(Netlify.env.get("ADMIN_EMAIL")||"").trim().toLowerCase();
    if(!user||!allowed||(user.email||"").toLowerCase()!==allowed) return Response.json({message:"无编辑权限。"}, {status:403});
    if(req.method!=="POST") return new Response("Method not allowed",{status:405});
    const form=await req.formData(), file=form.get("file");
    if(!(file instanceof File)) return Response.json({message:"请选择照片。"},{status:400});
    if(!["image/jpeg","image/png","image/webp","image/heic","image/gif"].includes(file.type)) return Response.json({message:"仅支持 JPG、PNG、WebP、HEIC 或 GIF。"},{status:400});
    if(file.size>4*1024*1024) return Response.json({message:"单张照片请控制在 4MB 以内。"},{status:413});
    const id=crypto.randomUUID(), ext=(file.name.split(".").pop()||"jpg").replace(/[^a-z0-9]/gi,"").slice(0,8)||"jpg";
    await getStore({name:"my-little-archive-media",consistency:"strong",region:"ap-southeast-1"}).set(`${id}.${ext}`,file,{metadata:{type:file.type}});
    return Response.json({id:`${id}.${ext}`,url:`/api/photo/${id}.${ext}`});
  }catch(e){console.error(e);return Response.json({message:"上传失败，请重试。"},{status:500});}
};
export const config={path:"/api/upload"};
