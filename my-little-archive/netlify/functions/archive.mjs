import {getStore} from "@netlify/blobs";
import {getUser} from "@netlify/identity";
const db=()=>getStore({name:"my-little-archive-data",consistency:"strong",region:"ap-southeast-1"});
const media=()=>getStore({name:"my-little-archive-media",consistency:"strong",region:"ap-southeast-1"});
const json=(data,status=200)=>Response.json(data,{status});
async function admin(){
  const user=await getUser();
  const email=(Netlify.env.get("ADMIN_EMAIL")||"").trim().toLowerCase();
  return !!user && !!email && (user.email||"").toLowerCase()===email;
}
export default async (req)=>{
  const url=new URL(req.url);
  try {
    if(req.method==="GET"){
      const year=Number(url.searchParams.get("year")||new Date().getFullYear());
      const month=Number(url.searchParams.get("month")||0);
      const all=await db().get("archive.json",{type:"json"})||{entries:[],covers:{}};
      const entries=all.entries.filter(e=>e.year===year && (!month||e.month===month)).sort((a,b)=>b.date.localeCompare(a.date));
      const covers={}; for(let m=1;m<=12;m++) if(all.covers[`${year}-${m}`]) covers[m]=all.covers[`${year}-${m}`];
      return json({entries,covers,year});
    }
    if(!["POST","PUT","DELETE"].includes(req.method)) return json({message:"Method not allowed"},405);
    if(!(await admin())) return json({message:"仅管理员可以编辑。请先登录管理员账号。"},403);
    const store=db(), all=await store.get("archive.json",{type:"json"})||{entries:[],covers:{}};
    if(req.method==="POST"){
      const body=await req.json();
      if(body.action==="cover"){
        all.covers[`${body.year}-${body.month}`]=body.photo;
      } else {
        const e=body.entry;
        if(!e?.date||!e?.title) return json({message:"请填写日期和标题。"},400);
        all.entries.push({...e,id:crypto.randomUUID(),year:Number(e.date.slice(0,4)),month:Number(e.date.slice(5,7)),createdAt:Date.now()});
      }
      await store.setJSON("archive.json",all); return json({ok:true});
    }
    if(req.method==="PUT"){
      const body=await req.json(); const idx=all.entries.findIndex(e=>e.id===body.entry?.id);
      if(idx<0) return json({message:"找不到这条记录。"},404);
      const e=body.entry; all.entries[idx]={...all.entries[idx],...e,year:Number(e.date.slice(0,4)),month:Number(e.date.slice(5,7))};
      await store.setJSON("archive.json",all); return json({ok:true});
    }
    if(req.method==="DELETE"){
      const body=await req.json(); all.entries=all.entries.filter(e=>e.id!==body.id);
      await store.setJSON("archive.json",all); return json({ok:true});
    }
  } catch(e){ console.error(e); return json({message:"保存失败，请稍后重试。"},500); }
};
export const config={path:"/api/archive"};
