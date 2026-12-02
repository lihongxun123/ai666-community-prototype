import type {Content} from '../b-prototype/store';
import {restorationWorkTarget} from './photo-restoration';
import {publicWorkRows} from './public-work-rows';
import {workRatios} from './work-feed';
import {contentMediaSrc} from './content-data';
import {hiddenPublicTarget} from './content-visibility';
const searchWorkCovers:Record<string,string>={'repair-portrait':'portrait','repair-interior':'interior','repair-color':'anime','repair-pet':'cat'};
export const workImage = (name: string) => contentMediaSrc(searchWorkCovers[name]||name);
export const workAuthors: Record<string, string> = {
 'repair-portrait':'修复笔记','repair-interior':'鹿与光','repair-color':'修复研究员','repair-pet':'小鹿',
  girl: '周与斯',
  cat: '小鹿',
  perfume: '鹿与光',
  portrait: '夏目川',
  anime: 'Tide',
  sea: '陈屿',
  cup: '鹿与光',
  underwater: '拾光',
  interior: '林间',
  dog: '小野',
  restore: '林间',
  headphones: 'Tide',
  tram: '她与海',
  writing: '林间',
  letter: '林间',
};
export const workVariants: Record<string, { title: string; description: string }> = {
 'repair-portrait':{title:'人像修复：保留自然肤色',description:'人像修复练习，比较肤色与明暗，保留原有神态。'},
 'repair-interior':{title:'空间照片修复练习',description:'修复背景中的杂乱边缘，保留空间光线。'},
 'repair-color':{title:'角色图像修复与配色',description:'调整图像局部色彩，修复不自然的边缘。'},
 'repair-pet':{title:'宠物照片细节修复',description:'保留毛发层次与表情，修复局部模糊。'},
  letter:{title:'写给夏天的一封信',description:'把一个普通的下午，写成自己的故事。'},
  headphones: {
    title: '只听见风的声音',
    description: '在日常声音里找到自己的节奏。',
  },
  tram: { title: '下一站，海边', description: '列车穿过城市，慢慢靠近海边。' },
  restore: {
    title: '旧照修复练习',
    description: '保留人物原有神态，修复影响观看的旧照划痕。',
  },
  perfume: {
    title: '一瓶夏日晴光',
    description: '透明瓶身与暖色光线，让产品成为画面的焦点。',
  },
  cup: {
    title: '柠檬与蓝花杯',
    description: '清亮的色彩和日常器物，组成一张轻快的静物画面。',
  },
  girl: { title: '夏日的转角', description: '在街角留住夏日的光线与人物。' },
  sea: { title: '日落之前', description: '记录海面与天空交界处的颜色。' },
  cat: { title: '西瓜味的夏天', description: '一只猫和一个悠闲的夏日午后。' },
  portrait: {
    title: '把阳光留在眼睛里',
    description: '观察光线如何落在人物面部。',
  },
  anime: {
    title: '风从蓝色花间经过',
    description: '用蓝色花与角色轮廓表现风的方向。',
  },
  underwater: {
    title: '沉入一场蓝色的梦',
    description: '表现水下光线与层次。',
  },
  interior: {
    title: '在海边住一下午',
    description: '记录空间里自然形成的秩序。',
  },
  dog: { title: '快乐没有理由', description: '捕捉日常散步时的一瞬间。' },
  writing: { title: '写作时刻', description: '用画面留住一个专注的下午。' },
};
export function discoverableWorks(records:Content[]) {
  const samples=Object.entries(workVariants).map(([id,work])=>{
    const sample=communityWorkSamples.find(row=>row.id===id);
    return {
      id,title:work.title,author:workAuthors[id],summary:work.description,image:workImage(id),likes:sample?.likes,
      target:id==='restore'?restorationWorkTarget:'work?item='+id,
      type:sample?.type||'图片',ratio:workRatios[searchWorkCovers[id]||id],
    };
  });
  const bulk=new Set(records.filter(record=>record.samplePlaceholder).map(record=>record.id));
  return publicWorkRows(records,samples).filter(work=>{
    const target=work.target||'work?item='+work.id;
    return !bulk.has(new URLSearchParams(target.split('?')[1]).get('id')||'')&&!hiddenPublicTarget(target);
  });
}

export const communityWorkSamples=[
 {id:'girl',title:'夏日的转角',author:'周与斯',type:'图片',likes:24},
 {id:'anime',title:'风从蓝色花间经过',author:'Tide',type:'图片',likes:18},
 {id:'sea',title:'日落之前',author:'陈屿',type:'视频',likes:32},
 {id:'letter',title:'写给夏天的一封信',author:'林间',type:'文字',likes:12},
 {id:'cat',title:'西瓜味的夏天',author:'小鹿',type:'图片',likes:28},
 {id:'interior',title:'在海边住一下午',author:'林间',type:'图片',likes:16},
 {id:'perfume',title:'一瓶夏日晴光',author:'鹿与光',type:'图片',likes:21},
 {id:'underwater',title:'沉入一场蓝色的梦',author:'拾光',type:'图片',likes:36},
 {id:'portrait',title:'把阳光留在眼睛里',author:'夏目川',type:'图片',likes:22},
 {id:'restore',title:'旧照修复练习',author:'林间',type:'图片',likes:8},
];
