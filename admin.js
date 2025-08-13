
export default function buildAdmin({ sock, owners, signature }){
  const isOwner = jid => owners.some(o => jid.includes(o.replace('+','')));
  return {
    isOwner
  }
}
