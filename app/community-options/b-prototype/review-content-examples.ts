// Independently addressable examples for the admin review queue and tutorial catalog.
// The folder and crop refer to the existing project artwork, not to generated media.
import type {AdminContent,ContentDraft} from './content-model';

type Example = {
  author:string;category:string;circle:string;image:string;post:string;lesson:string;
  question:string;action:string;check:string;
};

const examples:Example[] = [
  {author:'林间',category:'摄影',circle:'摄影创作',image:'restore.png',post:'旧照片修复时，我先做的三件事',lesson:'',question:'我把原件、第一次修补和最终版各存了一份。三张图并排，脸侧那条划痕到底从哪一版消失，一眼就能找到。',action:'先在副本里标出划痕，再单独修补一段衣领。',check:'放到同一倍率，人物眼角和衣料纹理都还能对上原图。'},
  {author:'阿岚',category:'摄影',circle:'摄影创作',image:'portrait.png',post:'旧照片修复时，脸上的细小纹理该留多少？',lesson:'用眼角和脸颊判断人像修补的范围',question:'只把脸颊磨平时，眼角的颗粒反而更明显。我想听听大家会从哪一步退回来。',action:'在脸颊与眼角各取一小块，以相同倍率比较亮度和颗粒。',check:'整张缩到正常观看尺寸，肤质应连贯，不能只有一块像塑料。'},
  {author:'时晴',category:'设计',circle:'创作交流',image:'cup.png',post:'杯身反光太碎，我收掉了右侧那块反光板',lesson:'用一张白卡理顺陶瓷杯的高光',question:'杯沿好看以后，杯身上的青花纹路反而糊了。我把右侧白卡后退了一掌，反光才没有切断花纹。',action:'固定杯子与机位，只移动一张白卡，拍下三个距离的版本。',check:'杯沿仍有轮廓，青花纹路经过高光的地方也能辨认。'},
  {author:'石榴',category:'IP与文创',circle:'创作交流',image:'cat.png',post:'西瓜挡住猫爪以后，这张角色图还读得懂吗？',lesson:'检查角色和手持道具的遮挡关系',question:'把西瓜放到正中间以后，猫的爪子完全消失了。挪开一点瓜皮，动作一下子清楚了。',action:'把画面缩成头像大小，先圈出两只爪子和瓜皮的外沿。',check:'遮挡顺序明确，猫爪接触瓜皮的位置没有黏成一片。'},
  {author:'木吉',category:'摄影',circle:'摄影创作',image:'tram.png',post:'电车进画面之前，我先留了一段空轨道',lesson:'街拍构图要给行驶方向留多少空间',question:'车头离右边太近时，整张照片看上去像要撞墙。我的第二个裁切保留了前方那一小段轨道。',action:'从同一张底图裁两版，一版沿车头切齐，一版保留前方轨道。',check:'把配图缩小，读者应能立即判断电车开往哪个方向。'},
  {author:'纪安',category:'设计',circle:'电商视觉',image:'headphones.png',post:'耳机详情页的第一张图，我先把线材收干净',lesson:'在小尺寸主图中保住耳机的轮廓',question:'线材和头梁重叠以后，买家看不出耳罩的朝向。我换了线缆的走向，主体才立得住。',action:'先找出头梁、耳罩与线材三个主要轮廓，移动重叠线条。',check:'缩到商品列表尺寸，左右耳罩仍然能被分开。'},
  {author:'风渡',category:'生活',circle:'创作交流',image:'window-by-the-sea.webp',post:'同一扇窗，室内和海面不能同时曝光怎么办？',lesson:'用窗框检查室内与海面的明暗层次',question:'我保住海面以后窗帘成了一团黑。给帘边留出灰阶，比把整间屋子提亮更自然。',action:'分别记录窗外水面、窗框和帘边三个位置的亮度差。',check:'水面没有整块发白，窗框与帘边之间也留有层次。'},
  {author:'甜椒',category:'电商营销',circle:'电商视觉',image:'perfume.png',post:'这支香水的瓶盖，总被修成另一个材质',lesson:'给香水瓶换背景时固定产品材质',question:'背景换成暖色后，金属瓶盖也跟着变成了塑料。我把瓶盖单独保护起来，再处理桌面。',action:'分别保护瓶身、瓶盖和标签，只在外部背景区域调整颜色。',check:'把改前和改后的瓶盖并排看，金属反光和标签字形应一致。'},
  {author:'扶桑',category:'设计',circle:'创作交流',image:'leaves.png',post:'绿色太多了，一片叶子怎样才会先被看见？',lesson:'用明度而非加饱和区分叶片层次',question:'我先把整张图转成灰度，才发现前后两片叶子的亮度差几乎没有。',action:'暂时关闭颜色，在灰度下拉开前景叶片和背景的明度。',check:'恢复颜色后，注意力应先落在目标叶片上，暗部也保留纹理。'},
  {author:'梅雨',category:'摄影',circle:'摄影创作',image:'underwater.png',post:'水下人像的发丝边缘，这版还像贴上去的吗？',lesson:'借水流方向整理水下人像的边缘',question:'我把发丝一根根画清楚后，人反而像贴在水上。顺着水流保留几束边缘以后自然很多。',action:'先标出水面亮纹与散开发束的方向，再处理逆向的边缘。',check:'看脸部边界和最外层发束，两个位置的光色应属于同一片水。'},
  {author:'晚灯',category:'生活',circle:'摄影创作',image:'interior.png',post:'留着窗边那把空椅，这间房才有人的感觉',lesson:'借一把椅子确定室内照片的观看位置',question:'第一次裁切把椅子裁没了，海景很好看，房间却没了尺度。我最后把椅背留回了画面。',action:'先找椅背的外框，再决定要给窗户和墙面各留多少位置。',check:'画面里至少有一个熟悉尺度的物件，让人能判断房间大小。'},
  {author:'南汀',category:'摄影',circle:'摄影创作',image:'sunset-wave-frame.webp',post:'我在浪花快散开时停下了这条镜头',lesson:'从海浪视频中选出有动作的封面帧',question:'同一段浪，刚起和刚落看起来差别很大。我想保留泡沫还能看见运动方向的那一帧。',action:'拖动时间轴，分别截下浪头形成、翻卷和消散的画面。',check:'封面独立显示时，还能看见波峰和清楚的前后层次。'},
  {author:'苏葵',category:'生活',circle:'创作交流',image:'writing.png',post:'把“风景很美”换掉以后，游记开头短了一半',lesson:'从一段游记里挑出可以看见的细节',question:'原稿用了三次“舒服”。留下海风掀起桌角那一句以后，几句评价都可以删掉了。',action:'圈出描述动作和物件的句子，再标出只表达评价的形容词。',check:'让没去过现场的人读一遍，他能说出一个具体发生的动作。'},
  {author:'榆青',category:'电商营销',circle:'电商视觉',image:'cup.png',post:'柠檬是配角，别让它盖过杯口的青花纹样',lesson:'静物配图里如何让道具退到第二眼',question:'柠檬的黄比青花亮太多。把它后移到杯身侧面，比单纯降低饱和度更有层次。',action:'保持相机不动，把柠檬由杯口前方移到侧后方。',check:'缩图时先看见杯子，再留意柠檬；道具不遮挡产品的识别部位。'},
  {author:'乔木',category:'IP与文创',circle:'创作交流',image:'anime.png',post:'人物换了发型，怎样还能一眼认出她？',lesson:'用轮廓和配色保留角色的识别点',question:'新发型很漂亮，但把身形和衣领一起换掉以后，看起来像另一个角色。',action:'画出头部轮廓和衣领的简化剪影，只替换一种外形特征。',check:'把新旧两张头像都缩小，至少两个稳定的识别点还在。'},
  {author:'罗青',category:'摄影',circle:'摄影创作',image:'last-light-tide.webp',post:'日落后的这张，我想留住潮水里的蓝绿色',lesson:'在暗部保留落潮时的颜色',question:'天暗下来以后，岩石缝里的水还有蓝绿的反光。整体加暖会把这层颜色吃掉。',action:'先调整水面局部暗部，再与不动的岩石颜色比较。',check:'水和岩石能清楚分开，暗部保持细节且没有一层灰雾。'},
  {author:'新枝',category:'设计',circle:'创作交流',image:'summer-print.webp',post:'这张版画的红太阳，到底该离标题多远？',lesson:'给窄屏活动横幅留出稳定的标题区',question:'我在桌面上看间距够用，放到手机上“夏天”两个字就碰到了树枝。',action:'用窄屏和宽屏各做一次裁切，标出标题与主要图形的共同安全范围。',check:'两种宽度都完整显示标题，活动名不遮住太阳和帆船。'},
  {author:'故里',category:'生活',circle:'创作交流',image:'dog.png',post:'狗跑进光里那一秒，白毛别修成一片白',lesson:'用耳尖和胸前白毛检查宠物照片高光',question:'背景压暗后狗的轮廓更清楚，但胸前那块已经看不出毛发。我退了一点曝光。',action:'放大耳尖和胸前两块浅色区域，分别检查毛发边缘。',check:'正常尺寸下能看到轮廓，放大以后亮部也有毛发方向。'},
  {author:'贺闻',category:'设计',circle:'电商视觉',image:'headphones.png',post:'做耳机的方版与竖版，我保住了同一条中轴',lesson:'同一件商品怎样适配方图和竖图',question:'竖版把耳罩挤到画面一侧，和方版放一起像两个系列。我先锁定商品中轴，再扩背景。',action:'先在方图上标出产品中轴和耳罩边界，再划出竖版的安全区。',check:'两张图并排看，商品比例一致、主光方向一致。'},
  {author:'檀舟',category:'摄影',circle:'摄影创作',image:'tram.png',post:'电车的黄色抢走了整条街，我尝试只改背景',lesson:'让街拍中的主体色保持稳定',question:'单独提高黄色会让路面也发橙。我保留车身原色，只让背景的蓝色安静一点。',action:'取样车身黄色，调整背景时始终保留这一块色值作参考。',check:'远看能找到车身，近看街景里仍有层次。'},
  {author:'安栗',category:'IP与文创',circle:'创作交流',image:'cat.png',post:'角色做成小头像以后，西瓜籽还需要画吗？',lesson:'在头像尺寸检查角色图的识别细节',question:'大图里每粒西瓜籽都清楚，缩到头像却像满脸斑点。我删掉边缘几粒再试。',action:'同时打开原图和头像尺寸的预览，观察眼睛、胡须和瓜籽。',check:'细节删减以后，表情仍然清楚，西瓜也能被认出来。'},
  {author:'关川',category:'摄影',circle:'摄影创作',image:'girl.png',post:'逆光人像不一定要把脸提到和天空一样亮',lesson:'给逆光人像保留面部与背景的亮度差',question:'第一次把脸提得很亮，人物像被单独打了一盏灯。我让脸颊回到原来稍暗的位置。',action:'先确定天空高光，再只调整面部阴影，保留发梢的边光。',check:'眼睛能看清，人物朝向和光线方向没有矛盾。'},
  {author:'易夏',category:'生活',circle:'创作交流',image:'window-by-the-sea.webp',post:'想留住海边午后的安静，窗帘为什么比海更重要',lesson:'用近景的细小变化讲出室内的时间感',question:'纯海景看不出时间，我保留了帘子上的斜影，午后的感觉一下明确了。',action:'分别裁一版只有窗外和一版保留帘边阴影的构图。',check:'不读标题也能从近景找到光照方向。'},
  {author:'岛山',category:'电商营销',circle:'电商视觉',image:'perfume.png',post:'瓶身的字被背景颜色染了，主图就不能用了',lesson:'给包装标签划出不可改动的区域',question:'换背景试了三次，最先出问题的都是标签上的细字。我单独留了一份原始标签。',action:'在产品原图上标出标签边缘，替换背景后叠回这一块核对。',check:'品牌文字、字距和印刷颜色与原包装一致。'},
  {author:'远帆',category:'设计',circle:'创作交流',image:'summer-print.webp',post:'海岸插画只留三种颜色，远处的船会不会消失？',lesson:'用三种颜色区分版画的前景和远景',question:'删掉渐变以后，船和海面粘在一起了。我换了一块浅色船帆，再去看缩略图。',action:'先只保留纸色、海面色和强调色，再对照远景轮廓。',check:'缩到卡片大小，帆船依然能从海面分离出来。'},
  {author:'阿澄',category:'生活',circle:'创作交流',image:'writing.png',post:'把产品介绍里的“高品质”删掉，接下来写什么？',lesson:'从产品资料里挑一句有依据的介绍',question:'原文每段都有“高品质”，但没有一句能核对。我把一条材质数据换进了第一句。',action:'把原资料里的材质、尺寸和使用条件分别抄出，只用能核对的事实写第一段。',check:'每个具体说法都能回到原文找到依据。'},
  {author:'小响',category:'摄影',circle:'摄影创作',image:'sea.png',post:'同一张落日照片，横版留海还是留天空？',lesson:'用地平线决定横幅裁切的比例',question:'我先保住夕阳倒影，再慢慢剪掉天空。最后发现地平线稍高时，海水更有重量。',action:'用相同底图裁两个横幅，分别保留更多天空和更多水面。',check:'太阳及倒影成为一组，地平线没有被切歪。'},
];

export function editorialReviewExample(record:AdminContent,index:number):ContentDraft {
  const e=examples[index-1];
  const picture='/home-prototype/'+e.image;
  const source=record.draft;
  if(record.kind==='post'){
    const body=[e.question,e.action,e.check].join('\n\n');
    return {...source,title:index%4===0?'':e.post,summary:e.question,body,
      blocks:[{id:'post-body',type:'段落',text:body}],category:e.category,circle:e.circle,media:picture,cover:picture,
      learningGoal:'',preparation:'',toolVersion:'',limitations:'',inputs:'',outputs:''};
  }
  const body='## '+e.lesson+'\n\n'+e.question+'\n\n### 动手试一次\n\n'+e.action+'\n\n### 检查结果\n\n'+e.check;
  return {...source,title:e.lesson,summary:e.action,body,blocks:[{id:'markdown-body',type:'Markdown',text:body}],category:e.category,
    media:'',cover:picture,learningGoal:e.check,preparation:'这篇教程的封面图，以及能够查看原图和缩略图的编辑工具。',toolVersion:'',limitations:'',inputs:'',outputs:''};
}
export function examplePostAuthor(index:number){return examples[index-1].author;}
