import { createClient } from 'npm:@supabase/supabase-js@2';
const cors = {'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS'};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,'Content-Type':'application/json'}});
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{headers:cors});
 if(req.method!=='POST')return reply({error:'Méthode refusée'},405);
 try{
 const auth=req.headers.get('Authorization');if(!auth?.startsWith('Bearer '))return reply({error:'Connexion requise'},401);
 const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_ANON_KEY')!,{global:{headers:{Authorization:auth}},auth:{persistSession:false}});
 const {data:user,error:uerr}=await db.auth.getUser(auth.slice(7));if(uerr||!user.user)return reply({error:'Session invalide'},401);
 const {data:allowed,error}=await db.rpc('raven_is_admin');if(error||!allowed)return reply({error:'Accès refusé'},403);
 const key=Deno.env.get('FIVEMANAGE_API_KEY');if(!key)return reply({error:'FiveManage non configuré'},503);
 const incoming=await req.formData();const file=incoming.get('file');if(!(file instanceof File)||file.size>5*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type))return reply({error:'Image JPEG, PNG ou WebP de 5 Mo maximum'},400);
 const b=new Uint8Array(await file.slice(0,12).arrayBuffer());const valid=file.type==='image/jpeg'?b[0]===255&&b[1]===216&&b[2]===255:file.type==='image/png'?b[0]===137&&b[1]===80&&b[2]===78&&b[3]===71:String.fromCharCode(...b.slice(0,4))==='RIFF'&&String.fromCharCode(...b.slice(8,12))==='WEBP';if(!valid)return reply({error:'Format invalide'},400);
 const slug=(v:unknown)=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,90);
 const base=slug(String(incoming.get('filename')||file.name).replace(/\.(jpg|jpeg|png|webp)$/i,''))||crypto.randomUUID();const ext={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp'}[file.type];const filename=base+ext;const category=slug(incoming.get('category'))||'autres';
 const form=new FormData();form.append('file',file,filename);form.append('filename',filename);form.append('path','raven-cole/'+category);
 const res=await fetch('https://api.fivemanage.com/api/v3/file',{method:'POST',headers:{Authorization:key},body:form});if(!res.ok)return reply({error:'FiveManage a refusé le fichier'},502);
 const result=await res.json();const url=result.url??result.data?.url??result.data?.file?.url??result.file?.url;if(typeof url!=='string'||!url.startsWith('https://'))return reply({error:'URL FiveManage non reconnue'},502);return reply({url});
 }catch{return reply({error:'Erreur de téléversement'},500)}
});
