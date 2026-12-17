import type { Region } from '../../../packages/documents/src/study';
import {getLanguage} from '../i18n';

const labels={
 storage:['No se pudo guardar el repaso.','Review could not be saved.','Impossible d’enregistrer la révision.'],
 unmask:['Las respuestas tapadas serán visibles. ¿Continuar?','Covered answers will be visible. Continue?','Les réponses masquées seront visibles. Continuer ?'],
 tape:['Cinta','Tape','Ruban'],
 title:['Tarjetas visuales','Visual flashcards','Cartes visuelles'],
 help:['Con Cinta, arrastra para tapar y toca para revelar. Cada cinta crea una tarjeta. Con Lazo, rodea una respuesta y crea una tarjeta aquí. Las tarjetas siguen el contenido de la página.',
 'Drag Tape over an answer and tap to reveal. Each strip creates a card. Or lasso an answer and create a card here. Cards follow the page content.',
 'Glissez le ruban sur une réponse et touchez pour la révéler. Chaque ruban crée une carte. Vous pouvez aussi entourer une réponse au lasso et créer une carte ici. Les cartes suivent le contenu de la page.'],
 prompt:['Pregunta opcional','Optional question','Question facultative'],
 add:['Crear tarjeta del lazo','Create card from lasso','Créer une carte du lasso'],
 empty:['Selecciona una zona con Lazo.','Select an area with Lasso.','Sélectionnez une zone au lasso.'],
 practice:['Practicar esta página','Practice this page','Réviser cette page'],
 reveal:['Revelar','Reveal','Révéler'],
 hide:['Ocultar','Hide','Masquer'],
 next:['Siguiente','Next','Suivante'],
 remove:['Eliminar tarjeta','Delete card','Supprimer la carte'],
 full:['Máximo de 200 tarjetas por página.','Limit of 200 cards per page.','Maximum de 200 cartes par page.'],
} as const;
export function label(key:keyof typeof labels){
 const lang=getLanguage();
 return labels[key][lang==='fr'?2:lang==='en'?1:0];
}

export function paintTape(ctx:CanvasRenderingContext2D,r:Region,open=false){
 ctx.save();
 if(!open){
  ctx.fillStyle='#ffda80';ctx.fillRect(r.x,r.y,r.width,r.height);
  if(r.width>=14 && r.height>=14){
   ctx.fillStyle='#62430e';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.font='bold '+Math.min(24,r.height*.8)+'px sans-serif';
   ctx.fillText('?',r.x+r.width/2,r.y+r.height/2);
  }
 }else ctx.setLineDash([5,4]);
 ctx.strokeStyle='#975d17';ctx.lineWidth=1.5;
 ctx.strokeRect(r.x,r.y,r.width,r.height);ctx.restore();
}

// Sample the clean layer in document coordinates, independent of screen zoom.
export function paintCard(canvas:HTMLCanvasElement,source:HTMLCanvasElement,r:Region,open:boolean){
 const x=Math.max(0,r.x-180),y=Math.max(0,r.y-140);
 const w=Math.min(768,r.x+r.width+180)-x,h=Math.min(1024,r.y+r.height+140)-y;
 const sx=source.width/768,sy=source.height/1024;
 canvas.width=Math.ceil(w*sx);canvas.height=Math.ceil(h*sy);
 const ctx=canvas.getContext('2d')!;
 ctx.scale(sx,sy);ctx.translate(-x,-y);
 ctx.drawImage(source,0,0,768,1024);paintTape(ctx,r,open);
}
