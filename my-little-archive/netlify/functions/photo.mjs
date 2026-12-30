import {getStore} from "@netlify/blobs";
export default async (_req,context)=>{
  const key=context.params.key;
  if(!/^[a-f0-9-]{36}\.(jpg|jpeg|png|webp|heic|gif)$/i.test(key||"")) return new Response("Not found",{status:404});
  const item=await getStore({name:"my-little-archive-media",consistency:"strong",region:"ap-southeast-1"}).getWithMetadata(key,{type:"blob"});
  if(!item) return new Response("Not found",{status:404});
  return new Response(item.data,{headers:{"Content-Type":item.metadata?.type||"application/octet-stream","Cache-Control":"public, max-age=31536000, immutable"}});
};
export const config={path:"/api/photo/:key"};
