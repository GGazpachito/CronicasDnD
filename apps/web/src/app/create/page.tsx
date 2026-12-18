import Link from "next/link";

export default function CreatePage(){
 return <main className="app-shell front-page">
  <header className="topbar"><Link className="wizard-class-link" href="/">← Menú principal</Link><div className="brand"><span className="brand-mark">D20</span><div><strong>CrónicasDnD</strong><span>Nuevo personaje</span></div></div></header>
  <div className="front-content"><span className="eyebrow">NUEVA AVENTURA</span><h1>Elige tu clase</h1><p>Primero completarás las elecciones de nivel 1 en una ventana independiente. Al guardar tus elecciones se mostrará la hoja principal. Los niveles posteriores se gestionan desde «Subir de nivel».</p>
   <div className="front-action-grid">
    <Link className="front-action-card" href="/fighter?new=1"><span className="front-action-symbol" aria-hidden="true">⚔</span><h2>Guerrero</h2><p>Clase y Campeón disponibles hasta nivel 20. Editor completo, equipo y recursos.</p><strong>Crear Guerrero</strong></Link>
    <Link className="front-action-card" href="/wizard?new=1"><span className="front-action-symbol" aria-hidden="true">✧</span><h2>Mago</h2><p>Progresión hasta nivel 20, con tradición de Evocación, hechizos y guardado completo.</p><strong>Crear Mago</strong></Link>
    <Link className="front-action-card" href="/warlock?new=1"><span className="front-action-symbol" aria-hidden="true">✺</span><h2>Brujo</h2><p>Progresión disponible hasta nivel 20. Invocaciones, Magia de Pacto, Maestro sobrenatural y Patrón Infernal a partir del nivel 3.</p><strong>Crear Brujo</strong></Link>
    <Link className="front-action-card" href="/druid?new=1"><span className="front-action-symbol" aria-hidden="true">❧</span><h2>Druida</h2><p>Progresión hasta nivel 20, magia natural y Forma salvaje vinculada al Bestiario.</p><strong>Crear Druida</strong></Link>
    <Link className="front-action-card" href="/monk?new=1"><span className="front-action-symbol" aria-hidden="true">✊</span><h2>Monje</h2><p>Progresión de niveles 1 a 20 y Guerrero de la Mano Abierta desde nivel 3.</p><strong>Crear Monje</strong></Link>
    <Link className="front-action-card" href="/barbarian?new=1"><span className="front-action-symbol" aria-hidden="true">⚒</span><h2>Bárbaro</h2><p>Niveles 1–20: Senda del Berserker, Poder indomable y Campeón primigenio.</p><strong>Crear Bárbaro</strong></Link>
    <Link className="front-action-card" href="/paladin?new=1"><span className="front-action-symbol" aria-hidden="true">✦</span><h2>Paladín</h2><p>Niveles 1–20: Imposición de manos, conjuros, Juramento de Devoción, Corcel fiel, auras, Golpes radiantes, Toque restaurador, Castigo de protección y Halo sagrado.</p><strong>Crear Paladín</strong></Link>
    <Link className="front-action-card" href="/rogue?new=1"><span className="front-action-symbol" aria-hidden="true">♠</span><h2>Pícaro</h2><p>Niveles 1–20: Pericia, Ataque furtivo, Ladrón, Golpes arteros, Reflejos de ladrón, beneficio épico y Golpe de suerte.</p><strong>Crear Pícaro</strong></Link>
    <Link className="front-action-card" href="/bard?new=1"><span className="front-action-symbol" aria-hidden="true">♫</span><h2>Bardo</h2><p>Nivel 1: Inspiración bárdica, magia de Carisma e instrumentos musicales.</p><strong>Crear Bardo</strong></Link>
    <Link className="front-action-card" href="/cleric?new=1"><span className="front-action-symbol" aria-hidden="true">✦</span><h2>Clérigo</h2><p>Niveles 1–20: Dominio de la Vida, Curación suprema e Intervención divina superior.</p><strong>Crear Clérigo</strong></Link>
    <Link className="front-action-card" href="/ranger?new=1"><span className="front-action-symbol" aria-hidden="true">➶</span><h2>Explorador</h2><p>Niveles 1–20: magia de niveles 1–5, maestrías, Pericia, Incansable, Cazador preciso, Sentidos ferales, beneficio épico y Matador de enemigos.</p><strong>Crear Explorador</strong></Link>
   </div>
  </div>
 </main>;
}
