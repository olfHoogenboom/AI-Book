export default function Offline() {
  return (
    <main style={{minHeight:'100vh',display:'grid',placeItems:'center',padding:24,textAlign:'center'}}>
      <div style={{maxWidth:520}}>
        <div style={{fontSize:56}}>✦</div>
        <h1>Je bent even offline</h1>
        <p>Je opgeslagen boek blijft op dit apparaat staan. Voor het herkennen van nieuwe pagina's en het maken van illustraties is een internetverbinding nodig.</p>
        <a href="/" style={{display:'inline-block',marginTop:16,padding:'12px 18px',borderRadius:14,background:'#7757d7',color:'white',textDecoration:'none',fontWeight:800}}>Terug naar VerhaalBeeld</a>
      </div>
    </main>
  );
}
