import Link from "next/link";

export default function Home(){
 return <main className="app-shell front-page">
  <header className="topbar"><div className="brand"><span className="brand-mark">D20</span><div><strong>CrónicasDnD</strong><span>Hojas de personaje · D&D 2024</span></div></div><div className="status"><span className="status-dot"/> Desarrollo local</div></header>
  <div className="front-content"><span className="eyebrow">BIENVENIDO A TU AVENTURA</span><h1>Gestor de personajes</h1><p>Crea personajes, continúa sus aventuras o consulta los catálogos de criaturas y conjuros.</p>
   <div className="front-action-grid">
    <Link href="/create" className="front-action-card"><span className="front-action-symbol" aria-hidden="true">✦</span><h2>Crear personaje</h2><p>Elige una clase y empieza en el nivel 1.</p><strong>Empezar creación</strong></Link>
    <Link href="/load" className="front-action-card"><span className="front-action-symbol" aria-hidden="true">▣</span><h2>Cargar personaje</h2><p>Recupera tus aventureros de PostgreSQL con su retrato y sus datos.</p><strong>Ver personajes</strong></Link>
    <Link href="/bestiary" className="front-action-card"><span className="front-action-symbol" aria-hidden="true">◆</span><h2>Bestiario</h2><p>Consulta las fichas y los ataques de familiares, bestias, monstruos y futuras criaturas.</p><strong>Explorar criaturas</strong></Link>
    <Link href="/spells" className="front-action-card"><span className="front-action-symbol" aria-hidden="true">✧</span><h2>Libro de conjuros</h2><p>Busca todos los conjuros del catálogo común y filtra por lista de clase, nivel o escuela.</p><strong>Explorar conjuros</strong></Link>
   </div>
   <p className="front-smallprint">Los personajes se guardan únicamente cuando confirmas «Guardar personaje» o «Guardar cambios» en su hoja.</p>
   <p className="front-smallprint">Contenido base adaptado del <a href="https://www.dndbeyond.com/srd" target="_blank" rel="noopener noreferrer">SRD 5.2.1</a> bajo Creative Commons Atribución 4.0 Internacional. Consulta la <Link href="/atribuciones">atribución oficial, las adaptaciones y las licencias</Link>.</p>
  </div>
 </main>;
}
