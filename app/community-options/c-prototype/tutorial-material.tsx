import {tutorialImage, type TutorialMaterialKind} from './tutorial-public';
import './tutorial-material.css';

/* oxlint-disable next/no-img-element -- Tutorials preserve public uploads and the original training photograph. */
/* oxlint-disable jsx-a11y/prefer-tag-over-role -- Each labelled figure combines multiple images or live typeset material inside a button. */
const photoStudies = {
  skin: {label:'肤色与明暗', x:.52, y:.45, zoom:1.4},
  fabric: {label:'衣领与布纹', x:.47, y:.72, zoom:1.65},
  edge: {label:'发丝与背景', x:.26, y:.26, zoom:2},
};

const handouts = {
  brief: {name:'本轮修改', title:'修订说明', rows:[['沿用','杯名、容量和原价'],['只改','开头两句，先交代用途']], example:'沿用上一稿中的杯名、240 mL 容量和原价。只改开头两句，先写适用场景。把这两句单独发回，其他段落沿用上一稿。'},
  form: {name:'交付格式', title:'商品资料卡', rows:[['品名','青瓷杯'],['容量','240 mL']], example:'按“品名、容量、售价”的顺序交一行。数值保留单位，资料没有给出的字段填“未提供”。例如：青瓷杯｜240 mL｜未提供。'},
  facts: {name:'资料摘录', title:'事实核对', rows:[['已给出','单杯容量 240 mL'],['待确认','能否放进洗碗机']], example:'资料原句为“这款青瓷杯容量 240 mL”。摘要可以写入容量。资料没有说明能否机洗，把它记入待确认项，避免擅自写进商品介绍。'},
};

export function TutorialMaterial({kind, cover, className='', compact=false}: {
  kind?:TutorialMaterialKind; cover:string; className?:string; compact?:boolean;
}) {
  if (!kind) return cover
    ? <img className={className} src={tutorialImage(cover)} alt=""/>
    : null;
  const small = compact ? ' tm-compact' : '';
  if (kind === 'skin' || kind === 'fabric' || kind === 'edge') {
    const study=photoStudies[kind];
    return <span className={'tutorial-material tm-photo '+className+small} role="img" aria-label={study.label+'的原图与修复对照'}>
      <span className="tm-pair">{['原图','修复后'].map((label,i)=><span className="tm-pane" key={label}>
        <img src={tutorialImage(cover)} alt="" style={{width:study.zoom*200+'%',transform:'translate(-'+((i+study.x)*50)+'%, -'+study.y*100+'%)'}}/>
        <span className="tm-tag">{label}</span>
      </span>)}</span>
    </span>;
  }
  const sheet=handouts[kind];
  return <span className={'tutorial-material tm-sheet tm-'+kind+' '+className+small} role="img" aria-label={sheet.title+'示例，'+sheet.rows.map(r=>r.join('，')).join('。')}>
    <span className="tm-page"><span className="tm-kicker">{sheet.name}</span><b>{sheet.title}</b>
      <span className="tm-fields">{sheet.rows.map(([label,value])=><span key={label}><span>{label}</span><b>{value}</b></span>)}</span>
    </span>
  </span>;
}

export function TutorialExample({kind}: {kind?:TutorialMaterialKind}) {
  if(kind !== 'brief' && kind !== 'form' && kind !== 'facts') return null;
  return <aside className="tm-example"><strong>{handouts[kind].title}示例</strong><p>{handouts[kind].example}</p></aside>;
}
