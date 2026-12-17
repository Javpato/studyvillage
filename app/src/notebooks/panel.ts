import {Rating,StudySchedule} from '../../../packages/runtime/src/study/fsrs';
import {browserKeyValue} from '../../../packages/runtime/src/storage/key-value';
import {studyLimit,type StudyCard,type Region} from '../../../packages/documents/src/study';
import {label as studyLabel,paintCard} from './study';
import type {NotebookStore} from '../companion/notebook-port';
import {monoIcon} from '../ui/pixel-icons';
import { PdfReader } from './pdf';
import { msg, t, setDisplayText, setDisplayAttribute } from '../i18n';
import { newNotebook,newPage,parseBackup,copyPage,hitsInk,type Notebook,type InkPage,type InkObject } from '../../../packages/documents/src/model';
import { NotebookRepository } from '../../../packages/documents/src/repository';
import { InkCanvasEditor,type InkTool } from './canvas-editor';
import { setPencilMode,subscribePencilMode } from '../input/pencil-mode';
import { drawInk,drawPage } from '../../../packages/documents/src/render';
import { downloadLocal } from '../../../packages/runtime/src/local-bridge/files';
import './style.css';
import type { AppActions,AppView } from '../../../packages/core/src/protocol/types';
import { SharedInkClient,type SharedInkView } from '../../../packages/runtime/src/documents/client';
import { sharedPageToPrivate,changesForPage,applyInkOperation,inkOperationSchema,type SharedInkPage,type InkOperation } from '../../../packages/documents/src/shared';
const el=<K extends keyof HTMLElementTagNameMap>(tag:K,text='')=>{const n=document.createElement(tag);if(text)setDisplayText(n,msg(text));return n;};
const button=(text:string,run:()=>void)=>{const b=el('button',text);b.type='button';b.onclick=run;return b;};
export class NotebookPanel {
 private sharedClient:Pick<SharedInkClient,'sync'|'view'|'commit'|'retry'|'discardPending'|'dispose'>|null=null;private getView:()=>AppView|null=()=>null;private getScope:()=>string=()=> 'village';private sharedMode=false;private sharedView:SharedInkView|null=null;private privateBook:Notebook|null=null;private sharedBase:SharedInkPage|null=null;private sharedBefore:InkPage|null=null;private moderating=false;private modeControls=el('div');private sharedScope='';private firstOpen=true;
 private background=el('select');private zoomControl=el('select');private pdfInput=el('input');private drawer=el('aside');private drawerTitle=el('h3');private shade=el('button');private libraryBody=el('div');private drawerMode:'library'|'options'='library';private optionTabs=new Map<string,{tab:HTMLButtonElement;panel:HTMLDivElement}>();private libraryToggle!:HTMLButtonElement;private optionsToggle!:HTMLButtonElement;private undoButton!:HTMLButtonElement;private redoButton!:HTMLButtonElement;private previousPage!:HTMLButtonElement;private nextPage!:HTMLButtonElement;
 private sharedUndo:{before:InkOperation;after:InkOperation}[]=[];private sharedRedo:{before:InkOperation;after:InkOperation}[]=[];
 connect(actions:AppActions,getView:()=>AppView|null,getScope:()=>string):void {
  this.getView=getView;this.getScope=getScope;this.repo??=new NotebookRepository();
  this.sharedClient=new SharedInkClient(actions,()=>{const view=getView();return {person:view?.identity.fingerprint??'',host:view?.network.hostId??null,namespace:view?.network.sessionId??null,scope:getScope(),joined:view?.network.phase==='JOINED',isAuthority:!!view?.network.isHost&&!view?.network.server};},this.repo as NotebookRepository,(person,scope)=>{
   const view=getView();if(!view||view.network.phase!=='JOINED')return false;const member=view.network.members.find(m=>m.identity.fingerprint===person);if(!member?.connected&&person!==view.identity.fingerprint)return false;
   if(scope==='village')return true;const [,owner,floorId,roomId]=scope.split(':');return member?.houseId===owner&&member.position.space?.floorId===floorId&&member.position.space?.roomId===roomId;
  },view=>{this.sharedView=view;if(this.sharedMode&&!this.editor.busy)this.renderShared();});
 }
 syncSession():void {this.sharedClient?.sync();if(this.sharedMode&&this.sharedScope!==this.getScope()){this.cancel();this.sharedScope=this.getScope();this.sharedUndo=[];this.sharedRedo=[];this.renderShared();}}
 private studyControls=el('div');
 private prompt=el('input');
 private feedback=el('p');
 private practice=button(studyLabel('practice'),()=>this.startPractice());
 private review=el('dialog');
 private toolPicker=el('select');
 private gesturePage:string|null=null;private editor:InkCanvasEditor;private unsubscribePencil:()=>void=()=>{};
 private get canvas(){return this.editor.canvas;}
 private pdf=new PdfReader();private pdfBackground:HTMLCanvasElement|null=null;private pdfKey='';private paintGeneration=0;
 readonly root=el('dialog');private repo:NotebookStore|null=null;private book:Notebook|null=null;private pageId='';private list=el('nav');private tools=el('div');private status=el('p');private title=el('input');private pageList=el('select');private history=new Map<string,InkPage[]>();private redo=new Map<string,InkPage[]>();private pending=Promise.resolve();private revision=new Map<string,number>();private generation=0;private failed=false;
 constructor(){
  this.editor=new InkCanvasEditor({tape:region=>this.addCard('tape',region),page:()=>this.page()??null,before:()=>{this.remember();this.gesturePage=this.pageId;},commit:()=>{this.gesturePage=null;this.changed();},rollback:()=>this.rollbackGesture(),canEdit:ink=>!this.sharedMode||this.canEditShared(ink),view:zoom=>this.updateZoom(zoom)});
  this.root.className='sv-notebook';setDisplayAttribute(this.root,'aria-label',msg('Cuaderno de tinta'));
  const head=el('header');head.className='sv-ink-header';
  this.libraryToggle=this.iconButton('Mis cuadernos','notes',()=>this.toggleDrawer('library'));this.libraryToggle.classList.add('sv-ink-library-toggle');
  const heading=el('div');heading.className='sv-ink-heading';heading.append(el('span','Cuaderno de tinta'));
  this.title.maxLength=100;setDisplayAttribute(this.title,'aria-label',msg('Título del cuaderno'));setDisplayAttribute(this.title,'placeholder',msg('Cuaderno'));this.title.onchange=()=>{if(this.book&&!this.sharedMode){this.book.title=this.title.value.trim()||t('Cuaderno');this.changed();void this.pending.then(()=>this.refreshList());}};heading.append(this.title);
  this.optionsToggle=this.iconButton('Opciones del cuaderno','gear',()=>this.toggleDrawer('options'));
  head.append(this.libraryToggle,heading,this.optionsToggle,this.iconButton('Cerrar','close',()=>this.root.close()));

  const toolbar=el('div');toolbar.className='sv-ink-toolbar';toolbar.setAttribute('role','toolbar');setDisplayAttribute(toolbar,'aria-label',msg('Herramientas de escritura'));
  const pen=el('div');pen.className='sv-ink-tool-picker';pen.append(monoIcon('brush',18));const tool=this.toolPicker;setDisplayAttribute(tool,'aria-label',msg('Herramienta'));
  for(const [key,label]of [['pen','Pluma'],['highlight','Resaltador'],['partial-erase','Borrador parcial'],['erase','Borrador'],['select','Lazo'],['tape',studyLabel('tape')],['hand','Mano'],['line','Línea'],['rectangle','Rectángulo']]){const option=el('option',label);option.value=key;tool.append(option);}tool.onchange=()=>{this.editor.tool=tool.value as InkTool;};pen.append(tool);
  const color=el('input');color.type='color';color.className='sv-ink-color';color.value=this.editor.color;setDisplayAttribute(color,'aria-label',msg('Color'));setDisplayAttribute(color,'title',msg('Color'));color.oninput=()=>this.editor.color=color.value;
  this.undoButton=this.iconButton('Deshacer','back',()=>this.undo(false));this.redoButton=this.iconButton('Rehacer','back',()=>this.undo(true));this.redoButton.classList.add('sv-ink-forward');
  toolbar.append(pen,color,this.undoButton,this.redoButton);

  const workspace=el('div');workspace.className='sv-ink-workspace';workspace.append(this.editor.root);
  this.shade.className='sv-ink-drawer-shade';this.shade.type='button';this.shade.hidden=true;setDisplayAttribute(this.shade,'aria-label',msg('Cerrar panel'));this.shade.onclick=()=>this.closeDrawer();
  this.drawer.className='sv-ink-drawer';this.drawer.hidden=true;const drawerHead=el('div');drawerHead.className='sv-ink-drawer-head';drawerHead.append(this.drawerTitle,this.iconButton('Cerrar panel','close',()=>this.closeDrawer()));this.drawer.append(drawerHead);
  this.libraryBody.className='sv-ink-library';this.list.className='sv-ink-book-list';setDisplayAttribute(this.list,'aria-label',msg('Mis cuadernos'));
  const libraryActions=el('div');libraryActions.className='sv-ink-library-actions';libraryActions.append(button('Nuevo cuaderno',()=>{void this.create().then(()=>this.closeDrawer());}),button('Importar PDF',()=>this.pdfInput.click()));this.libraryBody.append(el('p','Tus cuadernos y documentos, en un mismo lugar.'),libraryActions,this.list);
  this.tools.className='sv-ink-options';const tabs=el('div');tabs.className='sv-ink-tabs';tabs.setAttribute('role','tablist');setDisplayAttribute(tabs,'aria-label',msg('Opciones del cuaderno'));
  for(const [id,label]of [['ink','Tinta y selección'],['page','Página'],['files','Archivos'],['share','Compartir']]as const){const tab=button(label,()=>this.openTab(id));tab.setAttribute('role','tab');tab.id='sv-ink-tab-'+id;tab.setAttribute('aria-controls','sv-ink-options-'+id);const panel=el('div');panel.className='sv-ink-option-page';panel.id='sv-ink-options-'+id;panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',tab.id);this.optionTabs.set(id,{tab,panel});tabs.append(tab);}
  tabs.addEventListener('keydown',event=>{const entries=[...this.optionTabs],index=entries.findIndex(([,entry])=>entry.tab===document.activeElement);if(index<0)return;const next=event.key==='ArrowRight'?index+1:event.key==='ArrowLeft'?index-1:event.key==='ArrowDown'?index+2:event.key==='ArrowUp'?index-2:event.key==='Home'?0:event.key==='End'?entries.length-1:null;if(next===null)return;event.preventDefault();const [id,entry]=entries[(next+entries.length)%entries.length];this.openTab(id);entry.tab.focus();});
  this.tools.append(tabs,...[...this.optionTabs.values()].map(entry=>entry.panel));
  const ink=this.optionTabs.get('ink')!.panel,page=this.optionTabs.get('page')!.panel,files=this.optionTabs.get('files')!.panel;this.modeControls=this.optionTabs.get('share')!.panel;
  this.studyControls.className='sv-ink-action-list';
  this.prompt.maxLength=160;this.feedback.setAttribute('role','status');
  this.studyControls.append(el('h4',studyLabel('title')),el('p',studyLabel('help')),this.practice,
   this.field(studyLabel('prompt'),this.prompt),button(studyLabel('add'),()=>this.addCard('selection',this.editor.selectionArea)),this.feedback);
  ink.append(this.studyControls);
  this.review.className='sv-study-review';this.root.append(this.review);
  this.review.oncancel=e=>e.stopPropagation();
  const width=el('input');width.type='range';width.min='1';width.max='30';width.value='3';setDisplayAttribute(width,'aria-label',msg('Grosor'));width.oninput=()=>this.editor.width=Number(width.value);ink.append(this.field('Grosor',width));
  const pencil=el('input');pencil.type='checkbox';pencil.onchange=()=>setPencilMode(pencil.checked);const pencilLabel=el('label','Modo lápiz');pencilLabel.className='sv-ink-toggle sv-ink-pencil-mode';pencilLabel.prepend(pencil);ink.append(pencilLabel,el('p','El lápiz escribe y borra. Los dedos mueven, amplían y seleccionan sin dibujar ni borrar.'));
  const finger=el('input');finger.type='checkbox';finger.onchange=()=>{this.editor.fingerDrawing=finger.checked;};const fingerLabel=el('label','Dibujar con el dedo');fingerLabel.className='sv-ink-toggle';fingerLabel.prepend(finger);ink.append(fingerLabel,el('p','Sin activar esta opción, los dedos desplazan la página.'));
  this.unsubscribePencil=subscribePencilMode(enabled=>{pencil.checked=enabled;finger.disabled=enabled;fingerLabel.setAttribute('aria-disabled',String(enabled));this.editor.pencilMode=enabled;});
  const selection=el('div');selection.className='sv-ink-action-list';selection.append(el('h4','Lazo'),button('Copiar selección',()=>this.editor.copySelection()),button('Pegar selección',()=>this.editor.paste()),button('Eliminar selección',()=>this.editor.deleteSelection()));ink.append(selection);
  setDisplayAttribute(this.background,'aria-label',msg('Papel'));for(const [key,name]of [['blank','Blanco'],['lined','Rayas'],['grid','Cuadrícula']]){const option=el('option',name);option.value=key;this.background.append(option);}this.background.onchange=()=>{const current=this.page();if(current){this.remember();current.background=this.background.value as InkPage['background'];this.changed();}};
  const zoom=this.zoomControl;setDisplayAttribute(zoom,'aria-label',msg('Zoom'));for(const n of [25,50,75,100,125,150,200,300,400]){const option=el('option');option.textContent=n+'%';option.value=String(n);zoom.append(option);}zoom.value='100';zoom.onchange=()=>this.editor.setZoom(Number(zoom.value)/100);
  const viewActions=el('div');viewActions.className='sv-ink-two-actions';viewActions.append(button('Ajustar página',()=>{this.editor.fit();this.closeDrawer();}),button('Girar página',()=>this.editor.rotate()));
  const text=el('textarea');text.rows=5;setDisplayAttribute(text,'aria-label',msg('Texto de la página'));text.onchange=()=>{const current=this.page();if(!current)return;if(this.sharedMode){const own=this.sharedPage()?.texts.find(value=>value.author===this.ownId());void this.queueShared({id:crypto.randomUUID(),kind:'text',pageId:current.id,expected:own?.revision??0,text:text.value});}else{this.remember();current.text=text.value;this.changed();}};
  page.append(this.field('Papel',this.background),this.field('Zoom',zoom),viewActions,this.field('Texto de la página',text));
  const pageActions=el('div');pageActions.className='sv-ink-action-list';pageActions.append(button('Duplicar página',()=>this.newNotebookPage(this.page())),button('Subir',()=>{if(!this.book||this.sharedMode)return;const index=this.book.pages.findIndex(current=>current.id===this.pageId);if(index>0){[this.book.pages[index-1],this.book.pages[index]]=[this.book.pages[index],this.book.pages[index-1]];this.changed();}}),button('Eliminar página',()=>{const current=this.page();if(this.sharedMode||!current||!this.book||this.book.pages.filter(value=>!value.deleted).length<=1)return;current.deleted=true;this.pageId=this.book.pages.find(value=>!value.deleted)!.id;this.changed();}),button('Restaurar páginas',()=>{if(this.sharedMode)return;this.book?.pages.forEach(current=>current.deleted=false);this.changed();}));page.append(pageActions);
  const input=el('input');input.type='file';input.accept='.json';input.hidden=true;input.onchange=()=>{const file=input.files?.[0];if(file)void this.import(file);input.value='';};
  this.pdfInput.type='file';this.pdfInput.accept='application/pdf';this.pdfInput.hidden=true;this.pdfInput.onchange=()=>{const file=this.pdfInput.files?.[0];if(file)void this.importPdf(file).then(()=>this.closeDrawer());this.pdfInput.value='';};
  const importActions=el('div');importActions.className='sv-ink-action-list';importActions.append(el('h4','Importar'),button('Importar PDF',()=>this.pdfInput.click()),button('Importar copia',()=>input.click()));
  const exportActions=el('div');exportActions.className='sv-ink-action-list';exportActions.append(el('h4','Exportar'),button('Exportar PDF anotado',()=>{void this.exportPdf();}),button('Exportar copia editable',()=>{void this.backup();}),button('Exportar página PNG',()=>this.canvas.toBlob(blob=>{if(blob)downloadLocal('studyvillage-page.png',blob);})),button('Exportar solo esta página',()=>{const current=this.page();if(current?.pdf){this.canvas.toBlob(blob=>{if(blob)downloadLocal('shared-page.png',blob);});}else if(current&&this.book)this.download('studyvillage-page.json',JSON.stringify({...this.book,id:crypto.randomUUID(),revision:0,pages:[copyPage(current)]}),'application/json');}));files.append(importActions,exportActions,button('Reintentar guardado',()=>{this.failed=false;this.changed();}));
  this.modeControls.append(el('p','Comparte una copia de la página. Tu cuaderno privado se queda contigo.'),button('Compartir copia de esta página',()=>{void this.sharePage().then(()=>this.closeDrawer());}),button('Pizarra compartida',()=>{this.showShared();this.closeDrawer();}),button('Volver al cuaderno privado',()=>{this.showPrivate();this.closeDrawer();}),button('Guardar copia personal',()=>{void this.saveSharedCopy().then(()=>this.closeDrawer());}));
  const moderate=el('input');moderate.type='checkbox';moderate.onchange=()=>this.moderating=moderate.checked;const moderateLabel=el('label','Moderar trazos (propietario)');moderateLabel.className='sv-ink-toggle';moderateLabel.prepend(moderate);this.modeControls.append(moderateLabel);
  const recovery=el('details');recovery.className='sv-ink-recovery';recovery.append(el('summary','Recuperación y sincronización'),button('Exportar cambios pendientes',()=>{void this.repo?.outbox().then(operations=>this.download('studyvillage-pending-ink.json',JSON.stringify({schema:1,operations}),'application/json'));}),button('Reintentar sincronización',()=>{void this.sharedClient?.retry();}),button('Guardar borrador y descartar envíos',()=>{void this.preserveAndDiscard().then(()=>this.closeDrawer());}));this.modeControls.append(recovery);
  this.drawer.append(this.libraryBody,this.tools);workspace.append(this.shade,this.drawer);
  const footer=el('footer');footer.className='sv-ink-footer';this.status.setAttribute('role','status');this.status.setAttribute('aria-live','polite');footer.append(this.status);
  const navigation=el('div');navigation.className='sv-ink-page-navigation';this.previousPage=this.iconButton('Página anterior','back',()=>this.turnPage(-1));this.nextPage=this.iconButton('Página siguiente','back',()=>this.turnPage(1));this.nextPage.classList.add('sv-ink-forward');
  this.pageList.onchange=()=>{this.cancel();this.pageId=this.pageList.value;this.paint();if(this.book)this.companionSelection?.(this.book.id,this.pageId);};setDisplayAttribute(this.pageList,'aria-label',msg('Página'));navigation.append(this.previousPage,this.pageList,this.nextPage,this.iconButton('Nueva página','plus',()=>this.newNotebookPage()));footer.append(navigation);
  this.root.append(head,toolbar,workspace,footer,input,this.pdfInput);document.body.append(this.root);this.openTab('ink');
  this.root.addEventListener('close',()=>{this.review.close();this.editor.hideAnswers();this.cancel();this.closeDrawer(false);});this.root.addEventListener('keydown',event=>event.stopPropagation());this.root.addEventListener('cancel',event=>{if(!this.drawer.hidden){event.preventDefault();this.closeDrawer();}});
 }
 private addCard(kind:StudyCard['kind'],region:Region|null){
  const page=this.page();if(!page||this.sharedMode)return;
  if(!region){this.feedback.textContent=studyLabel('empty');return;}
  if((page.study?.length??0)>=studyLimit){
   this.feedback.textContent=this.status.textContent=studyLabel('full');return;
  }
  this.remember();
  page.study=[...page.study??[],{id:crypto.randomUUID(),kind,region,prompt:kind==='selection'?this.prompt.value.trim():''}];
  this.prompt.value='';this.feedback.textContent='';this.changed();
 }
 private startPractice(){
  const page=this.page();if(this.sharedMode||!page?.study?.length||!this.editor.backgroundReady)return;
  this.editor.hideAnswers();
  const heading=el('h3'),image=el('canvas'),question=el('p'),actions=el('div');
  heading.setAttribute('aria-live','polite');
  const learner=this.ownId()||'local-host';
  const deckId='ink:'+this.book!.id+':'+page.id;
  const ratings=el('div');
  let schedule:StudySchedule|undefined;
  try { if(!this.remoteAuthor)schedule=new StudySchedule(browserKeyValue,learner,[]); }
  catch { this.feedback.textContent=studyLabel('storage'); }
  const plan=()=>schedule?.plan({id:deckId,cards:page.study??[]});
  const first=plan()?.order[0];
  let index=Math.max(0,page.study.findIndex(c=>c.id===first)),open=false;
  const draw=()=>{
   const cards=page.study!;
   const card=cards[index];
   heading.textContent=studyLabel('title')+' · '+(index+1)+' / '+cards.length;
   question.textContent=card.prompt;question.hidden=!card.prompt;
   toggle.textContent=studyLabel(open?'hide':'reveal');
   next.disabled=cards.length===1;
   paintCard(image,this.canvas,card.region,open);
   ratings.replaceChildren();
   if(open&&schedule){
    const preview=schedule.preview(deckId,card.id);
    for(const [grade,text] of [[Rating.Again,'Reintentar'],[Rating.Hard,'Difícil'],[Rating.Good,'Lo sabía'],[Rating.Easy,'Fácil']] as const){
     const choice=button(text,()=>{
      if(!schedule||this.page()!==page||this.sharedMode||learner!==(this.ownId()||'local-host'))return;
      try{ schedule.rate(deckId,card.id,grade); }
      catch{ratings.textContent=studyLabel('storage');return;}
      const due=plan()?.order[0];
      if(!due){this.review.close();return;}
      index=page.study!.findIndex(c=>c.id===due);open=false;draw();
     });
     choice.title=preview[grade].card.due.toLocaleString();
     ratings.append(choice);
    }
   }
  };
  const toggle=button(studyLabel('reveal'),()=>{open=!open;draw();});
  const next=button(studyLabel('next'),()=>{index=(index+1)%page.study!.length;open=false;draw();});
  const remove=button(studyLabel('remove'),()=>{
   if(this.page()!==page||this.sharedMode)return;
   this.remember();page.study=page.study!.filter((_,i)=>i!==index);
   this.changed();
   if(!page.study.length){this.review.close();return;}
   index%=page.study.length;open=false;draw();
  });
  actions.append(toggle,next,remove,button('Cerrar',()=>this.review.close()));
  this.review.replaceChildren(heading,question,image,ratings,actions);
  this.review.setAttribute('aria-label',studyLabel('title'));draw();this.review.showModal();
 }
 private updateStudy(page?:InkPage){
  const disabled=this.sharedMode||!page;
  this.studyControls.hidden=disabled;
  const option=this.toolPicker.querySelector<HTMLOptionElement>('option[value=tape]')!;
  option.disabled=disabled;
  if(disabled&&this.editor.tool==='tape'){this.toolPicker.value='pen';this.editor.tool='pen';}
  if(this.review.open&&(disabled||this.reviewPage!==page))this.review.close();
  if(this.reviewPage?.id!==page?.id){this.prompt.value='';this.feedback.textContent='';}
  this.reviewPage=page;
  const count=page?.study?.length??0;
  this.practice.textContent=studyLabel('practice')+' ('+count+')';
  this.practice.disabled=!count||!this.editor.backgroundReady;
 }
 private reviewPage?:InkPage;
 private field(name:string,control:HTMLElement):HTMLLabelElement{const label=el('label');label.className='sv-ink-field';label.append(el('span',name),control);return label;}
 private iconButton(name:string,icon:string,run:()=>void):HTMLButtonElement{const control=button('',run);control.className='sv-ink-icon-button';setDisplayAttribute(control,'aria-label',msg(name));setDisplayAttribute(control,'title',msg(name));control.append(monoIcon(icon,18));return control;}
 private toggleDrawer(mode:'library'|'options'):void{if(this.drawerMode===mode&&!this.drawer.hidden)this.closeDrawer();else this.showDrawer(mode);}
 private showDrawer(mode:'library'|'options'):void{this.cancel();this.drawerMode=mode;this.drawer.hidden=false;this.shade.hidden=false;this.libraryBody.hidden=mode!=='library';this.tools.hidden=mode!=='options';setDisplayText(this.drawerTitle,msg(mode==='library'?'Mis cuadernos':'Opciones del cuaderno'));this.libraryToggle.setAttribute('aria-expanded',String(mode==='library'));this.optionsToggle.setAttribute('aria-expanded',String(mode==='options'));if(mode==='library')void this.refreshList();}
 private closeDrawer(focus=true):void{const wasOpen=!this.drawer.hidden;this.drawer.hidden=true;this.shade.hidden=true;this.libraryToggle.setAttribute('aria-expanded','false');this.optionsToggle.setAttribute('aria-expanded','false');if(focus&&wasOpen)(this.drawerMode==='library'?this.libraryToggle:this.optionsToggle).focus();}
 private openTab(id:string):void{for(const [key,{tab,panel}]of this.optionTabs){const selected=key===id;panel.hidden=!selected;tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;}}
 private updateZoom(zoom:number):void{const percent=String(Math.round(zoom*100));this.zoomControl.querySelector('[data-fit]')?.remove();if(![...this.zoomControl.options].some(option=>option.value===percent)){const option=el('option');option.dataset.fit='true';option.value=percent;option.textContent=percent+'%';this.zoomControl.prepend(option);}this.zoomControl.value=percent;}
 private turnPage(direction:number):void{const pages=this.book?.pages.filter(page=>!page.deleted)??[],index=pages.findIndex(page=>page.id===this.pageId);const next=pages[index+direction];if(next){this.cancel();this.pageId=next.id;this.paint();if(this.book)this.companionSelection?.(this.book.id,this.pageId);}}
 async openMaterials():Promise<void>{await this.open();this.showDrawer('library');}
 private page(){return this.book?.pages.find(p=>p.id===this.pageId);}
 private ownId(){return this.remoteAuthor||(this.getView()?.identity.fingerprint??'');}
 private sharedPage(){return this.sharedView?.state.pages.find(p=>p.id===this.pageId);}
 private canEditShared(ink:InkObject):boolean{const object=this.sharedPage()?.objects.find(o=>o.id===ink.id);return !object||object.author===this.ownId()||(this.moderating&&this.getScope().startsWith(`room:${this.ownId()}:`));}
 private showShared():void {
  if(!this.sharedClient||!this.remoteAuthor&&!this.getView()?.network.sessionId){setDisplayText(this.status,msg('Entra en una aldea para compartir una página.'));return;}
  this.cancel();if(!this.sharedMode)this.privateBook=this.book;this.sharedMode=true;this.sharedScope=this.getScope();this.sharedClient.sync();this.sharedView=this.sharedClient.view();this.sharedUndo=[];this.sharedRedo=[];this.book=null;this.renderShared();
 }
 private showPrivate():void {this.cancel();this.sharedMode=false;this.sharedBase=null;this.sharedBefore=null;this.title.disabled=false;if(this.privateBook){const book=this.privateBook;this.privateBook=null;this.select(book);}else{this.book=null;void this.open();}void this.refreshList();}
 private renderShared():void {
  if(!this.sharedMode||!this.sharedView||this.editor.busy)return;
  const pages=this.sharedView.state.pages.map(sharedPageToPrivate);const id=this.book?.id??crypto.randomUUID();
  this.book={schema:1,id,revision:0,title:t('Pizarra compartida'),updatedAt:Date.now(),pages};
  if(!pages.some(p=>p.id===this.pageId))this.pageId=pages[0]?.id??'';
  this.title.value=t('Pizarra compartida');this.title.disabled=true;this.list.replaceChildren(el('p','Cada persona edita sus trazos. La copia compartida no cambia tu cuaderno privado.'));
  this.background.disabled=true;this.paint();
  const error=this.sharedView.error;
  setDisplayText(this.status,msg(error?'Hay cambios sin sincronizar. Guarda una copia personal antes de resolver el conflicto.':this.sharedView.pending?'Guardado localmente; pendiente del anfitrión.':this.sharedView.connected?'Guardado y confirmado por el anfitrión.':'Sin conexión. Tus cambios pendientes se conservan.'));
 }
 private async queueShared(operation:InkOperation,record=true):Promise<boolean>{
  if(!this.sharedClient)return false;
  const page=operation.kind==='page.create'?null:this.sharedView?.state.pages.find(p=>p.id===operation.pageId);
  let inverse:InkOperation|null=null;
  if(operation.kind==='objects'&&page)inverse={id:crypto.randomUUID(),kind:'objects',pageId:page.id,changes:operation.changes.map(c=>({id:c.id,expected:c.expected+1,ink:page.objects.find(o=>o.id===c.id)?.ink??null}))};
  if(operation.kind==='text'&&page)inverse={id:crypto.randomUUID(),kind:'text',pageId:page.id,expected:operation.expected+1,text:page.texts.find(o=>o.author===this.ownId())?.text??''};
  try{await this.sharedClient.commit(operation);if(record&&inverse){this.sharedUndo.push({before:inverse,after:operation});if(this.sharedUndo.length>40)this.sharedUndo.shift();this.sharedRedo=[];}this.sharedView=this.sharedClient.view();this.renderShared();return true;}
  catch{setDisplayText(this.status,msg('No se pudo guardar. Exporta tus cambios.'));return false;}
 }
 private async sharePage():Promise<void>{
  const page=this.page();if(!page||!this.sharedClient||!this.getView()?.network.sessionId){setDisplayText(this.status,msg('Entra en una aldea para compartir una página.'));return;}
  this.cancel();await this.pending;if(this.failed)return;
  if(page.study?.length&&!window.confirm(studyLabel('unmask')))return;
  let copy=copyPage(page);
  if(page.pdf){const canvas=document.createElement('canvas');await this.pdf.paint(page.pdf.attachment,page.pdf.page,await this.repo!.attachment(page.pdf.attachment),canvas);const ctx=canvas.getContext('2d')!;for(const ink of page.ink)drawInk(ctx,ink);ctx.fillStyle='#24402f';ctx.font='18px sans-serif';page.text.split('\n').forEach((line,i)=>ctx.fillText(line,32,48+i*26,704));copy={...newPage(page.title),image:canvas.toDataURL('image/png'),background:'blank'};}
  const operation:InkOperation={id:crypto.randomUUID(),kind:'page.create',page:{id:copy.id,title:copy.title,background:copy.background,ink:copy.ink,text:copy.text,...(copy.image?{image:copy.image}:{})}};
  if(!await this.queueShared(operation))return;this.showShared();this.pageId=copy.id;this.renderShared();
 }
 private async preserveAndDiscard():Promise<void>{if(!this.sharedClient||!this.sharedMode||!this.book?.pages.length||!this.repo)return;const book={...structuredClone(this.book),id:crypto.randomUUID(),revision:0,title:t('Copia de la pizarra')};try{const saved=await this.repo.save(book);await this.sharedClient.discardPending();this.privateBook=saved;this.showPrivate();}catch{setDisplayText(this.status,msg('No se pudo guardar. Exporta tus cambios.'));}}
 private async saveSharedCopy():Promise<void>{if(!this.sharedMode||!this.page()||!this.repo)return;const book=newNotebook(t('Copia de la pizarra'));book.pages=[copyPage(this.page()!)];try{const saved=await this.repo.save(book);this.privateBook=saved;this.showPrivate();}catch{setDisplayText(this.status,msg('No se pudo guardar. Exporta tus cambios.'));}}
 private newNotebookPage(source?:InkPage):void {
  if(!this.book)return;const page=source?copyPage(source):newPage();
  if(this.sharedMode){void this.queueShared({id:crypto.randomUUID(),kind:'page.create',page:{id:page.id,title:page.title,background:page.background,ink:page.ink,text:page.text,...(page.image?{image:page.image}:{})}}).then(saved=>{if(saved){this.pageId=page.id;this.renderShared();}});return;}
  this.book.pages.push(page);this.pageId=page.id;this.changed();
 }
 private async undoShared(forward:boolean):Promise<void>{
  const source=forward?this.sharedRedo:this.sharedUndo,target=forward?this.sharedUndo:this.sharedRedo,entry=source.at(-1);if(!entry)return;
  const desired=forward?entry.after:entry.before,expected=forward?entry.before:entry.after;
  if(desired.kind==='page.create'||expected.kind==='page.create')return;
  const page=this.sharedView?.state.pages.find(p=>p.id===desired.pageId);if(!page)return;
  let operation:InkOperation;
  if(desired.kind==='objects'&&expected.kind==='objects'){
   const conflict=expected.changes.some(c=>JSON.stringify(page.objects.find(o=>o.id===c.id)?.ink??null)!==JSON.stringify(c.ink));
   if(conflict){setDisplayText(this.status,msg('No se puede deshacer: ese trazo cambió en otro dispositivo.'));return;}
   operation={...desired,id:crypto.randomUUID(),changes:desired.changes.map(c=>({...c,expected:page.objects.find(o=>o.id===c.id)?.revision??0}))};
  }else if(desired.kind==='text'&&expected.kind==='text'){
   const own=page.texts.find(t=>t.author===this.ownId());if((own?.text??'')!==expected.text){setDisplayText(this.status,msg('No se puede deshacer: ese trazo cambió en otro dispositivo.'));return;}
   operation={...desired,id:crypto.randomUUID(),expected:own?.revision??0};
  }else return;
  if(await this.queueShared(operation,false)){source.pop();target.push(entry);}
 }
 private cancel(){this.editor.cancel();}
 private rollbackGesture(){if(this.gesturePage&&this.book){const previous=this.history.get(this.gesturePage)?.pop();const index=this.book.pages.findIndex(p=>p.id===this.gesturePage);if(previous&&index>=0)this.book.pages[index]=previous;this.gesturePage=null;}}
 private remember(){const p=this.page();if(!p)return;if(this.sharedMode){this.sharedBefore={...p,ink:p.ink.slice()};this.sharedBase=this.sharedPage()?structuredClone(this.sharedPage()!):null;}const h=this.history.get(p.id)??[];h.push({...p,ink:p.ink.slice()});if(h.length>40)h.shift();this.history.set(p.id,h);this.redo.set(p.id,[]);}
 private undo(forward:boolean){if(this.sharedMode){void this.undoShared(forward);return;}const p=this.page();if(!p||!this.book)return;const source=forward?this.redo:this.history,target=forward?this.history:this.redo;const previous=source.get(p.id)?.pop();if(!previous)return;target.set(p.id,[...(target.get(p.id)??[]),{...p,ink:p.ink.slice()}]);this.book.pages[this.book.pages.indexOf(p)]=previous;this.changed();}
 private paint(){const pages=this.book?.pages.filter(page=>!page.deleted)??[],index=pages.findIndex(page=>page.id===this.pageId);this.previousPage.disabled=index<=0;this.nextPage.disabled=index<0||index===pages.length-1;this.undoButton.disabled=this.sharedMode?!this.sharedUndo.length:!(this.history.get(this.pageId)?.length);this.redoButton.disabled=this.sharedMode?!this.sharedRedo.length:!(this.redo.get(this.pageId)?.length);const page=this.page();if(!page){this.updateStudy();this.canvas.getContext('2d')!.clearRect(0,0,768,1024);this.pageList.replaceChildren();return;}this.background.value=page.background;
  if(page.pdf){const key=page.pdf.attachment+':'+page.pdf.page;if(this.pdfKey===key&&this.pdfBackground)this.editor.setBackground(this.pdfBackground);else{this.editor.setBackground(null);void this.loadPdf(page,key);}}
  else if(page.image){const key='image:'+page.id;if(this.pdfKey===key&&this.pdfBackground)this.editor.setBackground(this.pdfBackground);else{this.editor.setBackground(null);void this.loadImage(page,key);}}
  else this.editor.setBackground(null);
  this.updateStudy(page);this.editor.paint();this.pageList.replaceChildren();this.book!.pages.filter(p=>!p.deleted).forEach((p,i)=>{const o=el('option');o.value=p.id;o.textContent=p.title||`${t('Página')} ${i+1}`;this.pageList.append(o);});this.pageList.value=page.id;const text=this.root.querySelector('textarea')!;if(document.activeElement!==text)text.value=this.sharedMode?(this.sharedPage()?.texts.find(t=>t.author===this.ownId())?.text??''):page.text;for(const b of this.root.querySelectorAll('button'))if([t('Subir'),t('Eliminar página'),t('Restaurar páginas')].includes(b.textContent??''))b.disabled=this.sharedMode;
 }
 private changed(){if(!this.book)return;if(this.sharedMode){const p=this.page();if(p&&this.sharedBefore&&this.sharedBase){const op=changesForPage(this.sharedBefore,p,this.sharedBase);this.sharedBefore=null;this.sharedBase=null;if(op)void this.queueShared(op);}this.paint();return;}this.paint();const snapshot=structuredClone(this.book);const generation=++this.generation;setDisplayText(this.status,msg('Guardando…'));
  this.pending=this.pending.then(async()=>{if(this.failed)throw new Error(t('No se pudo guardar. Exporta tus cambios.'));if(!this.remoteStore)snapshot.revision=this.revision.get(snapshot.id)??snapshot.revision;const saved=await this.repo!.save(snapshot);this.revision.set(saved.id,saved.revision);if(this.book?.id===saved.id){if(!this.remoteStore||generation===this.generation)this.book.revision=saved.revision;if(this.remoteStore&&generation===this.generation){this.book=saved;this.paint();}}if(generation===this.generation)setDisplayText(this.status,msg('Guardado en este dispositivo'));}).catch(e=>{this.failed=true;this.status.textContent=t(e instanceof DOMException&&e.name==='QuotaExceededError'?'No se pudo guardar. Exporta tus cambios.':e instanceof Error?e.message:'No se pudo guardar. Exporta tus cambios.');});
 }
 private async refreshList(){if(!this.repo||this.sharedMode)return;const books=await this.repo.list();this.list.replaceChildren();for(const book of books.sort((a,b)=>b.updatedAt-a.updatedAt)){const control=button('',()=>{void this.pending.then(async()=>{if(this.failed)return;const latest=(await this.repo!.list()).find(value=>value.id===book.id);if(latest){this.select(latest);this.closeDrawer();void this.refreshList();}});});control.className='sv-ink-book';control.dataset.active=String(book.id===this.book?.id);const cover=el('span');cover.className='sv-ink-book-cover';cover.append(monoIcon(book.pages.some(page=>page.pdf)?'notes':'brush',22));const description=el('span'),title=el('strong');title.textContent=book.title;const count=el('small');setDisplayText(count,msg(book.pages.filter(page=>!page.deleted).length===1?'1 página':'{p0} páginas',{p0:book.pages.filter(page=>!page.deleted).length}));description.append(title,count);control.append(cover,description);this.list.append(control);}}
 private select(book:Notebook){this.cancel();this.sharedMode=false;this.title.disabled=false;this.background.disabled=false;this.history.clear();this.redo.clear();this.book=book;this.revision.set(book.id,book.revision);this.pageId=book.pages.find(p=>!p.deleted)!.id;this.title.value=book.title;this.failed=false;this.paint();this.companionSelection?.(book.id,this.pageId);}
 private async create(){await this.pending;if(this.failed)return;this.select(newNotebook(t('Cuaderno')));this.changed();await this.pending;await this.refreshList();}
 private remoteAuthor='';
 companionSharedState(){return this.sharedMode&&this.sharedView?{view:this.sharedView,scope:this.getScope(),namespace:this.getView()?.network.sessionId??'',author:this.ownId(),page:this.pageId,moderating:this.moderating}:null;}
 async companionSharedCommit(namespace:string,scope:string,raw:unknown){if(!this.sharedMode||scope!==this.getScope()||namespace!==this.getView()?.network.sessionId||!this.sharedClient)throw Error('network');const operation=inkOperationSchema.parse(raw);applyInkOperation(this.sharedClient.view().state,this.ownId(),operation,scope.startsWith(`room:${this.ownId()}:`));if(!await this.queueShared(operation))throw Error('No se pudo guardar. Exporta tus cambios.');return this.companionSharedState();}
 useCompanionShared(state:{view:SharedInkView;scope:string;namespace:string;author:string;page:string;moderating?:boolean},commit:(operation:InkOperation)=>Promise<unknown>){this.remoteAuthor=state.author;this.moderating=!!state.moderating;this.getScope=()=>state.scope;this.sharedView=state.view;this.sharedScope=state.scope;this.sharedClient={sync:()=>{},view:()=>this.sharedView!,commit:async op=>{const response=await commit(op) as typeof state;this.sharedView=response.view;this.renderShared();},retry:async()=>{},discardPending:async()=>{},dispose:()=>{}};this.sharedMode=true;this.pageId=state.page;this.renderShared();}
 leaveCompanionShared(){if(!this.remoteAuthor)return;this.sharedMode=false;this.sharedClient=null;this.sharedView=null;this.remoteAuthor='';this.book=null;this.title.disabled=false;this.background.disabled=false;}
 companionSelection?: (id:string,page:string)=>void;
 private remoteStore=false;
 useRemoteStore(store:NotebookStore){if(this.repo)throw Error('Notebook already open');this.remoteStore=true;this.repo=store;this.modeControls.hidden=true;}
 async flushCompanion(){await this.pending;if(this.failed)throw Error(t('No se pudo guardar. Exporta tus cambios.'));}
 companionState(){return {book:this.sharedMode?null:this.book?.id??null,page:this.pageId,shared:this.sharedMode};}
 adoptCompanionBook(book:Notebook,page?:string){if(this.editor.busy||this.sharedMode)return;this.repo?.observe?.(book);if(this.book?.id!==book.id){this.select(book);}else if(book.revision>this.book.revision){this.book=book;this.revision.set(book.id,book.revision);this.title.value=book.title;}if(page&&book.pages.some(p=>p.id===page&&!p.deleted))this.pageId=page;this.paint();}
 async open(){if(!this.root.open)this.root.showModal();if(this.firstOpen){this.firstOpen=false;requestAnimationFrame(()=>this.editor.fit());}try{this.repo??=new NotebookRepository();await this.pending;await this.refreshList();if(!this.book){const books=await this.repo.list();if(books.length)this.select(books.sort((a,b)=>b.updatedAt-a.updatedAt)[0]);else await this.create();}}catch(e){this.status.textContent=String(e);}}
 private download(name:string,text:string,type:string){downloadLocal(name,new Blob([text],{type}));}
 private async import(file:File){try{if(file.size>32*1024*1024)throw new Error('La copia supera 32 MiB.');await this.pending;if(this.failed)return;const parsed=JSON.parse(await file.text());let book=parseBackup(JSON.stringify(parsed.notebook??parsed));if(parsed.attachments){for(const a of parsed.attachments){if(typeof a.id!=='string'||typeof a.base64!=='string'||a.base64.length>28*1024*1024)throw new Error('Copia no válida.');const bytes=Uint8Array.from(atob(a.base64),(c:string)=>c.charCodeAt(0));if(await this.hash(bytes)!==a.sha256)throw new Error('Copia no válida.');await this.repo!.attach(a.id,bytes);}}for(const p of book.pages)if(p.pdf)await this.repo!.attachment(p.pdf.attachment);const existing=(await this.repo!.list()).find(b=>b.id===book.id);if(existing)book={...book,id:crypto.randomUUID(),revision:0};this.select(book);this.changed();await this.pending;await this.refreshList();}catch(e){this.status.textContent=String(e);}}
 private async hash(bytes:Uint8Array){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes.slice().buffer))).map(b=>b.toString(16).padStart(2,'0')).join('');}
 private async backup(){if(!this.book||!this.repo||!this.book.pages.length)return;try{const book=structuredClone(this.book);const attachments=[];for(const id of new Set(book.pages.flatMap(p=>p.pdf?[p.pdf.attachment]:[]))){const bytes=await this.repo.attachment(id);let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));attachments.push({id,base64:btoa(binary),sha256:await this.hash(bytes)});}this.download(book.title+'.studyvillage.json',JSON.stringify({notebook:book,attachments}),'application/json');}catch(e){this.status.textContent=String(e);}}
 private async loadPdf(page:InkPage,key:string){if(!page.pdf||!this.repo)return;const generation=++this.paintGeneration;try{const canvas=document.createElement('canvas');await this.pdf.paint(page.pdf.attachment,page.pdf.page,await this.repo.attachment(page.pdf.attachment),canvas);if(generation!==this.paintGeneration||this.page()?.id!==page.id)return;this.pdfKey=key;this.pdfBackground=canvas;this.paint();}catch(e){this.status.textContent=String(e);}}
 private async imageSurface(source:string):Promise<HTMLCanvasElement>{const image=new Image();image.src=source;await image.decode();const canvas=document.createElement('canvas');canvas.width=768;canvas.height=1024;const ctx=canvas.getContext('2d')!;ctx.fillStyle='#fff';ctx.fillRect(0,0,768,1024);ctx.drawImage(image,0,0,768,1024);return canvas;}
 private async loadImage(page:InkPage,key:string):Promise<void>{const generation=++this.paintGeneration;try{const canvas=await this.imageSurface(page.image!);if(generation!==this.paintGeneration||this.page()?.id!==page.id)return;this.pdfKey=key;this.pdfBackground=canvas;this.paint();}catch{setDisplayText(this.status,msg('Copia no válida.'));}}
 private async importPdf(file:File){try{if(file.size>20*1024*1024)throw new Error('El PDF supera 20 MiB.');await this.pending;if(this.failed)return;const bytes=new Uint8Array(await file.arrayBuffer()),id=crypto.randomUUID();const pdf=await this.pdf.open(id,bytes);const book=newNotebook(file.name.slice(0,100));book.pages=Array.from({length:pdf.numPages},(_,i)=>({...newPage(),background:'blank',pdf:{attachment:id,page:i+1}}));await this.repo!.attach(id,bytes);this.select(book);this.changed();await this.pending;await this.refreshList();}catch(e){this.status.textContent=String(e);}}
 private async exportPdf(){if(!this.book||!this.repo)return;if(this.book.pages.some(p=>p.study?.length)&&!window.confirm(studyLabel('unmask')))return;try{const book=structuredClone(this.book);const {PDFDocument}=await import('pdf-lib');const doc=await PDFDocument.create();for(const page of book.pages.filter(p=>!p.deleted)){const canvas=document.createElement('canvas');canvas.width=768;canvas.height=1024;const ctx=canvas.getContext('2d')!;drawPage(ctx,page);if(page.image){ctx.drawImage(await this.imageSurface(page.image),0,0);for(const ink of page.ink)drawInk(ctx,ink);ctx.fillStyle='#24402f';ctx.font='18px sans-serif';page.text.split('\n').forEach((line,i)=>ctx.fillText(line,32,48+i*26,704));}if(page.pdf){await this.pdf.paint(page.pdf.attachment,page.pdf.page,await this.repo.attachment(page.pdf.attachment),canvas);for(const ink of page.ink)drawInk(ctx,ink);ctx.fillStyle='#24402f';ctx.font='18px sans-serif';page.text.split('\n').forEach((line,i)=>ctx.fillText(line,32,48+i*26,704));}const png=await doc.embedPng(canvas.toDataURL());doc.addPage([768,1024]).drawImage(png,{x:0,y:0,width:768,height:1024});}downloadLocal(book.title+'.pdf',new Blob([(await doc.save()).slice().buffer],{type:'application/pdf'}));}catch(e){this.status.textContent=String(e);}}
 dispose(){this.unsubscribePencil();this.sharedClient?.dispose();this.editor.dispose();void this.pdf.close();this.cancel();this.root.remove();void this.pending.finally(()=>this.repo?.close());}
}
