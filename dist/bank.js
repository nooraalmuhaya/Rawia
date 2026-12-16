'use strict';
const bi=(en,ar)=>[en,ar];
const words=(en,ar)=>en.split('|').map((v,i)=>bi(v,ar.split('|')[i]));
const bank={};
function card(id,kind,difficulty,title,prompt,hint,items=[],answer=[]){
  bank[id]={id,kind,difficulty,title,prompt,hint,items,answer};
}
card('house','tiles','medium',bi('Repair Zahra’s house','ترميم بيت زهرة'),STORY.puzzle,bi('Follow the gold edges toward the centre.','تتبّع الحواف الذهبية باتجاه الوسط.'));
card('lantern','lights','hard',bi('Repair the lantern','إصلاح الفانوس'),STORY.switches,bi('A corner affects three lights. The centre affects five. Compare the edges first.','الزاوية تؤثر في ثلاثة مصابيح والوسط في خمسة. قارن الأطراف أولاً.'));
card('supplies','allocate','medium',bi('Deliver essential supplies','توصيل المؤن'),bi('Pack 9 loaves. Give the first home twice as many as the second. Save 3 for the last.','وزّع 9 أرغفة. للأول ضعف الثاني وللأخير ثلاثة.'),bi('Set aside the last share before dividing.','ضع حصة البيت الأخير جانبًا قبل القسمة.'),words('Blue door|Arch|Canal','الباب الأزرق|القوس|القناة'),[4,2,3]);
card('garden','sequence','medium',bi('Restore the community garden','إحياء حديقة الحيّ'),bi('Plant the seeds in order. Tap each step.','ازرع البذور بالترتيب. اضغط على كل خطوة.'),bi('Seeds need loose soil and a covering before their first drink.','تحتاج البذور إلى تربة مفككة وغطاء قبل السقي.'),words('Cover seeds|Water gently|Loosen soil|Sow seeds','غطّ البذور|اسق برفق|فكّك التربة|انثر البذور'),[2,3,0,1]);
card('market','match','medium',bi('Help the local market','مساعدة سوق الحيّ'),bi('Pair each order with its price. One orange costs 3 coins, one fig costs 2.','صِل الطلب بثمنه. البرتقالة بثلاث عملات والتينة بعملتين.'),bi('Price one kind of fruit at a time.','احسب ثمن كل صنف على حدة.'),words('3 figs|4 oranges|2 figs + 1 orange|7|6|12','٣ تينات|٤ برتقالات|تينتان وبرتقالة|٧|٦|١٢'),[4,5,3]);
card('support','decision','hard',bi('Community support','التكافل في الحيّ'),bi('Two neighbours can walk to the kitchen. One cannot leave home. You have one courier. Choose a plan.','جاران يستطيعان الذهاب للمطبخ والثالث لا يغادر بيته. لديك موصّل واحد. اختر خطة.'),bi('Check who has no other way to collect a meal.','فكّر فيمن لا وسيلة أخرى له للحصول على وجبته.'),words('Leave every meal at the kitchen|Deliver to the housebound neighbour and reserve two meals|Send all meals to the nearest door','اترك الوجبات في المطبخ|أوصل وجبة لمن لا يغادر بيته واحجز وجبتين|أرسل الكل لأقرب بيت'),[1]);
const mainJobs=Object.values(bank);
card('baskets','logic','medium',bi('Basket labels','بطاقات السلال'),bi('Dates go before figs. Bread goes last. What goes in the middle?','التمر قبل التين. الخبز أخيرًا. ماذا نضع في الوسط؟'),bi('Place the last basket first.','حدّد السلة الأخيرة أولًا.'),words('Dates|Bread|Figs','التمر|الخبز|التين'),[2]);
card('change','math','easy',bi('Market change','الباقي'),bi('Pay 20 for three bags at 4 each. How much change?','دفعت ٢٠ مقابل ثلاثة أكياس بسعر ٤ للواحد. كم الباقي؟'),bi('Find the total spent before subtracting.','احسب مجموع المشتريات قبل الطرح.'),[],[8]);
card('tools','match','easy',bi('Tools for trades','أدوات الحرف'),bi('Pair each craftsperson with a tool.','صِل كل حرفي بأداته.'),bi('Think of the material each person shapes.','فكّر في المادة التي يشكّلها كل حرفي.'),words('Tailor|Potter|Carpenter|Saw|Needle|Wheel','خيّاط|خزّاف|نجّار|منشار|إبرة|دولاب'),[4,5,3]);
card('chimes','memory','medium',bi('Door chimes','أجراس الأبواب'),bi('Memorise the bells. Hide them, then repeat the pattern.','احفظ الأجراس. أخفها ثم كرر النمط.'),bi('Listen for the repeated note.','انتبه للنغمة المتكررة.'),words('Low|Middle|High','منخفض|متوسط|عالٍ'),[0,2,1,1,0]);
card('shade','decision','easy',bi('A shaded seat','مقعد في الظل'),bi('An elder needs shade and a clear walking path. Where should the bench go?','يحتاج مسن إلى الظل وممر مفتوح. أين نضع المقعد؟'),bi('Keep the doorway and path free.','أبقِ الباب والممر مفتوحين.'),words('Under the tree beside the path|Across the door|In the sunny square','تحت الشجرة بجانب الدرب|أمام الباب|في الساحة المشمسة'),[0]);
card('water','allocate','hard',bi('Water jars','جرار الماء'),bi('Share 12 cups. Mint needs 2 more than roses. Basil needs 4.','قسّم ١٢ كوبًا. يحتاج النعناع كوبين أكثر من الورد والحبق يحتاج أربعة.'),bi('Remove the basil share and the extra two cups.','اطرح حصة الحبق والكوبين الإضافيين.'),words('Mint|Roses|Basil','نعناع|ورد|حبق'),[5,3,4]);
card('bread','sequence','easy',bi('The baker’s morning','صباح الخبّاز'),bi('Put the bakery steps in order.','رتّب مراحل إعداد الخبز.'),bi('Dough rises before it enters the oven.','يختمر العجين قبل دخول الفرن.'),words('Let rise|Serve|Bake|Knead','اتركه يختمر|قدّم|اخبز|اعجن'),[3,0,2,1]);
card('compass','rotate','medium',bi('Street signs','لافتات الدرب'),bi('Tap each sign to point to its destination. From left to right, east, south, west.','أدر اللافتات بالضغط. من اليسار لليمين، شرق، جنوب، غرب.'),bi('North is up. Each tap turns clockwise.','الشمال في الأعلى. كل ضغطة تدير السهم مع الساعة.'),[],[1,2,3]);
card('weights','math','medium',bi('The spice scale','ميزان العطّار'),bi('Five identical spice bags and a 2 g weight balance 37 g. Grams per bag?','خمسة أكياس متساوية ووزن ٢ غ توازن ٣٧ غ. كم غرامًا في الكيس؟'),bi('Remove the weight, then divide equally.','أزل الوزن ثم اقسم بالتساوي.'),[],[7]);
card('colours','memory','hard',bi('Weaver’s pattern','نقش النسّاج'),bi('Memorise the thread order, hide it and weave it again.','احفظ ترتيب الخيوط وأخفه ثم انسجه من جديد.'),bi('Group the six threads into pairs.','قسّم الخيوط الستة إلى أزواج.'),words('Gold|Blue|Red|Green','ذهبي|أزرق|أحمر|أخضر'),[3,1,2,0,1,3]);
card('boats','logic','medium',bi('Boat queue','طابور القوارب'),bi('Green leaves after red but before blue. Yellow leaves first. Which boat leaves third?','الأخضر بعد الأحمر وقبل الأزرق. الأصفر أولًا. أي قارب ثالثًا؟'),bi('Draw four places and fill the ends.','تخيّل أربعة أماكن واملأ الطرفين.'),words('Blue|Green|Red|Yellow','الأزرق|الأخضر|الأحمر|الأصفر'),[1]);
card('mosaic','rotate','easy',bi('Fountain mosaic','زليج النافورة'),bi('Rotate the four arrows toward the centre of the square.','أدر الأسهم الأربعة نحو مركز المربع.'),bi('Each corner needs a diagonal pointing inward.','يحتاج كل ركن إلى سهم قطري للداخل.'),[],[1,2,0,3]);
const sideJobs=Object.values(bank).slice(mainJobs.length);
function weeklyJob(round=0,member=0){
  const n=2+Math.floor(Date.parse(weekKey())/604800000)%6+round+member;
  const plans=[
    [n,2*n,n+1],
    [n+1,n,n-1],
    [n*2,n+2,n],
    [n-1,n+1,n]
  ];
  const answer=plans[round],total=answer.reduce((a,b)=>a+b);
  const prompts=[
    bi('Pack '+total+' portions. The quay needs '+n+', the square needs twice that, and the lane gets the rest.','وزّع '+total+' حصة. للرصيف '+n+' وللساحة ضعف ذلك وللدرب الباقي.'),
    bi('Divide '+total+' pears. The square takes '+n+'. The quay gets one more than the square.','وزّع '+total+' إجاصة. للساحة '+n+' وللرصيف واحدة أكثر من الساحة.'),
    bi('Pack '+total+' dates. The lane needs '+n+', the quay twice as many and the square takes the rest.','وزّع '+total+' تمرة. للدرب '+n+' وللرصيف ضعفها والباقي للساحة.'),
    bi('Split '+total+' rolls equally, then move one from the quay to the square.','قسّم '+total+' رغيفًا بالتساوي ثم انقل رغيفًا من الرصيف للساحة.')
  ];
  return {id:'weekly',kind:'allocate',difficulty:'weekly',title:bi('Circle pantry','مخزن الحلقة'),
    prompt:prompts[round],week:weekKey(),round,
    hint:bi('Start with a known share. Check the total across all three stops.','ابدأ بالحصة المعروفة وتحقق من مجموع الحصص الثلاث.'),
    items:words('Quay|Square|Lane','الرصيف|الساحة|الدرب'),answer};
}
