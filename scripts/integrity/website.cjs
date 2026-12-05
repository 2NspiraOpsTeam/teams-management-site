// Explicit entrances only. Never follow redirects to an unreviewed host or
// interpret a redirect/error body as the deployed application's HTML.
async function website(config, contract, fetcher=fetch) {
 const problems=[],metrics={};
 const origin=new URL(config.origin);
 if(origin.protocol!=='https:'||origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash)throw Error('Invalid monitoring origin');
 const options={redirect:'manual',signal:AbortSignal.timeout(12000),headers:{'User-Agent':'TeamsIntegrityMonitor/2.0'}};
 const response=await fetcher(origin.href,options);
 metrics.homepageStatus=response.status;
 if(response.status!==200){
  problems.push('Homepage HTTP '+response.status);
  if(response.status>=300&&response.status<400)problems.push('Unexpected canonical homepage redirect');
  await response.body?.cancel();
 }else if(!response.headers.get('content-type')?.includes('text/html')){
  problems.push('Homepage content type regression');await response.body?.cancel();
 }else{
  const html=await response.text();
  if(config.expected_release&&response.headers.get('x-teams-release')!==config.expected_release)problems.push('Website release fingerprint changed');
  if(!html.includes('<title>'+contract.home_title+'</title>')||contract.forbidden_home_copy.some(s=>html.includes(s)))problems.push('Sharing metadata regression');
 }
 if(config.retired_origin){
  const retired=new URL(config.retired_origin);
  if(retired.protocol!=='https:'||retired.username||retired.password||retired.pathname!=='/'||retired.search||retired.hash||retired.origin===origin.origin)throw Error('Invalid retired origin');
  // One request, no redirect following: verify the exact approved destination.
  const r=await fetcher(retired.href,{...options,signal:AbortSignal.timeout(12000)});
  metrics.retiredHomepageStatus=r.status;
  if(r.status!==308||r.headers.get('location')!==origin.href)problems.push('Retired preview redirect regression');
  await r.body?.cancel();
 }
 return {problems,metrics};
}
module.exports={website};
