'use strict';
// Story, Knowledge and Interactive missions for the three worlds. Content only:
// missions.js plays whatever is listed here, so a new mission needs no new code.
//
// A mission is a list of steps:
//   say(who,en,ar)                          a line of the story
//   go(place)                               walk somewhere in Al-Jar
//   collect([places],items)                 find things around Al-Jar
//   task(id,kind,title,prompt,hint,...)     a puzzle, using the kinds in bank.js
//   ask(question,options,answer,why)        one question with options A, B and C
//
// Verses and hadith are summarised in our own words and always carry a reference.
// They are never presented as quotations. reviewStatus stays 'needs-review' until a
// qualified person approves the mission.
const worlds=[
// unlock keeps world opening data-driven: chapters completed in Al-Jar,
// personal progress points (XP), and one completed main story mission.
 {id:'jar',icon:'heart',tone:'coral',needs:0,unlock:{chapters:0,points:0,mainMission:''},name:bi('Al-Jar','الجار'),sub:bi('The Neighbourhood of Kindness','حيّ اللطف'),theme:bi('Neighbours, adab and community care','الجيرة والأدب ورعاية المجتمع')},
 {id:'ilm',icon:'book',tone:'gold',needs:4,unlock:{chapters:2,points:60,mainMission:'jar-hammer'},name:bi('Al-Ilm','العلم'),sub:bi('The City of Knowledge','مدينة المعرفة'),theme:bi('Seerah, heritage and careful thinking','السيرة والتراث والتفكير المتأنّي')},
 {id:'ard',icon:'leaf',tone:'sage',needs:4,unlock:{chapters:3,points:100,mainMission:'jar-hammer'},name:bi('Al-Ard','الأرض'),sub:bi('The Living Oasis','الواحة الحيّة'),theme:bi('Water, planting and caring for the earth','الماء والغرس والعناية بالأرض')}
];
const taleKinds=[
 {id:'story',icon:'book',label:bi('Story missions','مهام القصة')},
 {id:'knowledge',icon:'spark',label:bi('Knowledge missions','مهام المعرفة')},
 {id:'interactive',icon:'puzzle',label:bi('Interactive missions','مهام تفاعلية')}
];
// who: portrait number from the approved character sheets.
const taleCast={
 zahra:{face:8,name:bi('Lalla Zahra','لالة زهرة')},omar:{face:12,name:bi('Si Omar','السي عمر')},naima:{face:13,name:bi('Naima','نعيمة')},
 ilyas:{face:14,name:bi('Ilyas','إلياس')},amina:{face:15,name:bi('Amina','أمينة')},youssef:{face:16,name:bi('Youssef','يوسف')},
 hiba:{face:17,name:bi('Hiba','هبة')},rawiya:{face:18,name:bi('Rawiya','راوية')},salim:{face:19,name:bi('Uncle Salim','العم سالم')}
};
const say=(who,en,ar)=>({kind:'say',who,text:bi(en,ar)});
const go=(place,en,ar)=>({kind:'go',place,text:bi(en,ar)});
const collect=(places,items,en,ar)=>({kind:'collect',places,items,text:bi(en,ar)});
const task=(id,kind,title,prompt,hint,items=[],answer=[],extra={})=>({kind:'task',job:{id:'tale-'+id,kind,difficulty:'medium',title,prompt,hint,items,answer,tale:true,...extra}});
const ask=(question,options,answer,why)=>({kind:'ask',question,options,answer,why});

const tales=[
 // ------------------------------------------------------------------ AL-JAR
 {id:'jar-harira',world:'jar',type:'story',who:'salim',value:bi('Sharing with neighbours','مشاركة الجيران'),
  title:bi('A Bowl for the New Door','طبق للباب الجديد'),
  steps:[
   go('salim','Meet Uncle Salim in the courtyard','قابل العم سالم في الساحة'),
   say('salim','Can you smell that? Harira. The whole lane can smell it. This morning a family moved into the house by the arch. Their pots are still in boxes.','هل تشمّ هذه الرائحة؟ إنها الحريرة، والدرب كله يشمّها. انتقلت هذا الصباح عائلة إلى البيت القريب من القوس، وما زالت قدورهم في الصناديق.'),
   say('salim','I wanted to send a bowl, but I was embarrassed. It is only soup, and not much of it. Then Lalla Zahra laughed at me. “Add water,” she said, “and find some bread.”','أردت أن أرسل لهم طبقًا ثم خجلت، فهو حساء بسيط وقليل. فضحكت لالة زهرة وقالت: «زِد الماء، وابحث عن بعض الخبز».'),
   collect(['stall','garden','zahra'],[bi('Bread from the stall','خبز من البسطة'),bi('Mint from the garden','نعناع من الحديقة'),bi('Lalla Zahra’s blue bowl','طبق لالة زهرة الأزرق')],'Gather what the meal needs','اجمع ما تحتاجه الوجبة'),
   go('arch','Take the meal to the house by the arch','خذ الوجبة إلى البيت القريب من القوس'),
   say('hiba','You are the first people to knock. My mother cried a little when she saw the bread. She said, “Now it feels like a home.”','أنتم أول من طرق بابنا. دمعت عينا أمي حين رأت الخبز وقالت: «الآن صار هذا بيتنا».'),
   ask(bi('Why did Uncle Salim hesitate at first?','لماذا تردّد العم سالم في البداية؟'),words('He did not like the new family|He thought his gift was too small|He had already eaten','لم تعجبه العائلة الجديدة|ظنّ أن هديته قليلة|كان قد أكل'),1,bi('He felt shy about plain soup. A small gift that is sent helps more than a great one that stays at home.','خجل من حساء بسيط. الهدية الصغيرة التي تصل أنفع من الكبيرة التي تبقى في البيت.')),
   ask(bi('What was the advice to Abu Dharr about cooking broth?','ما الوصية التي تلقّاها أبو ذر عند طبخ المرق؟'),words('Add water and remember your neighbours|Cook only for your guests|Keep the best part for yourself','أن يكثر الماء ويتعاهد جيرانه|أن يطبخ لضيوفه فقط|أن يحتفظ بالأفضل لنفسه'),0,bi('Sahih Muslim 2625 reports the Prophet ﷺ advising him to add water to the broth and share it with neighbours. Sharing does not need wealth.','في صحيح مسلم 2625 أن النبي ﷺ أوصاه أن يكثر ماء المرق ويتعاهد جيرانه. فالمشاركة لا تحتاج إلى غنى.')),
   ask(bi('A neighbour brings you something simple that you do not need. What is the best reply?','أحضر لك جار شيئًا بسيطًا لا تحتاجه. ما أفضل رد؟'),words('Tell them you already have better|Leave it outside the door|Thank them warmly and return the kindness','تخبره أن لديك أفضل منه|تتركه خارج الباب|تشكره بصدق وترد له اللطف'),2,bi('Sahih al-Bukhari 2566 teaches neighbours not to look down on a gift, however small. The gift carries care.','يعلّمنا صحيح البخاري 2566 ألا يستصغر الجار هدية جاره مهما قلّت، فالهدية تحمل المودة.')),
   ask(bi('You want to welcome a family, but you do not know what they eat. What do you do?','تريد الترحيب بعائلة ولا تعرف ماذا تأكل. ماذا تفعل؟'),words('Ask them kindly, then choose|Send nothing, to be safe|Send a lot and hope','تسألهم بلطف ثم تختار|لا ترسل شيئًا احتياطًا|ترسل الكثير وتأمل خيرًا'),0,bi('One kind question shows more care than a guess. It also starts a conversation.','سؤال لطيف واحد فيه عناية أكثر من التخمين، وهو بداية للتعارف.'))
  ],
  lesson:bi('Being a good neighbour begins with noticing. You do not need much to share, only the will to knock.','حسن الجوار يبدأ بالانتباه. لا تحتاج إلى الكثير لتشارك، بل إلى أن تطرق الباب.'),
  source:bi('Sahih Muslim 2625 · Sahih al-Bukhari 2566','صحيح مسلم 2625 · صحيح البخاري 2566')},

 {id:'jar-hammer',world:'jar',type:'story',who:'rawiya',value:bi('Adab in disagreement','أدب الخلاف'),
  title:bi('The Hammer After Midnight','المطرقة بعد منتصف الليل'),
  steps:[
   go('rawiya','Find Rawiya near the mosaic','ابحث عن راوية قرب الزليج'),
   say('rawiya','Nobody on our street slept last night. Tak, tak, tak. Youssef is cutting tiles for a wedding order, and he only has the nights to finish it.','لم ينم أحد في دربنا البارحة. طق، طق، طق. يقطع يوسف الزليج لطلبية عرس، ولا يجد غير الليل لإنهائها.'),
   say('rawiya','Naima has an early stall, so she is angry. Someone wants to write “Noisy!” on his door. I wrote two lists: what we feel, and what we actually know.','تفتح نعيمة بسطتها باكرًا، ولذلك هي غاضبة. ويريد أحدهم أن يكتب «مزعج!» على بابه. كتبتُ قائمتين: ما نشعر به، وما نعرفه حقًا.'),
   go('fountain','Speak with Youssef by the fountain','تحدّث مع يوسف عند النافورة'),
   say('youssef','The noise reaches you? I am sorry. I thought the thick walls hid it. I was afraid to ask for help, because the order is already late.','هل يصلكم الصوت؟ أعتذر إليكم. ظننت أن الجدران السميكة تحجبه. وخجلت أن أطلب المساعدة لأن الطلبية متأخرة.'),
   task('hammer','sequence',bi('A good conversation','حديث طيّب'),bi('Put the conversation in an order that keeps everyone’s dignity.','رتّب خطوات الحديث بما يحفظ كرامة الجميع.'),bi('Begin with respect. End by checking how it went.','ابدأ بالاحترام، واختم بالسؤال عمّا تغيّر.'),words('Agree on quiet hours together|Greet him and choose a private moment|Come back later and ask how it is going|Explain the problem, then listen','اتفقوا معًا على ساعات للهدوء|سلّم عليه واختر وقتًا على انفراد|عُد لاحقًا واسأل كيف تسير الأمور|اشرح المشكلة ثم استمع'),[1,3,0,2]),
   ask(bi('What did the street not know before speaking to Youssef?','ما الذي لم يعرفه أهل الدرب قبل الحديث مع يوسف؟'),words('That he makes tiles|That he did not know the noise carried|That a wedding was coming','أنه يصنع الزليج|أنه لم يكن يعلم أن الصوت يصلهم|أن هناك عرسًا قريبًا'),1,bi('They had judged him before asking him. A short talk changed the whole picture.','حكموا عليه قبل أن يسألوه. حديث قصير غيّر الصورة كلها.')),
   ask(bi('Why is writing on his door a poor choice?','لماذا لا تصلح الكتابة على بابه؟'),words('The paint is expensive|He may not see it|It shames him in public and solves nothing','الطلاء غالي الثمن|قد لا يراها|تحرجه أمام الناس ولا تحل شيئًا'),2,bi('Advice given in private protects a person’s dignity. Public shame usually closes the door.','النصيحة على انفراد تحفظ الكرامة، أما الإحراج أمام الناس فيغلق الباب غالبًا.')),
   ask(bi('You are tired and angry. What does the hadith in Sahih al-Bukhari 6019 advise about speaking?','أنت متعب وغاضب. بماذا يوصي حديث صحيح البخاري 6019 في الكلام؟'),words('Say what is good, or stay silent|Say everything at once|Send a friend to argue for you','قل خيرًا أو اصمت|قل كل شيء دفعة واحدة|أرسل صديقًا يجادل عنك'),0,bi('The report links faith with good speech and with honouring the neighbour. Waiting until you can speak well is part of adab.','يربط الحديث بين الإيمان وحسن الكلام وإكرام الجار. ومن الأدب أن تنتظر حتى تحسن القول.')),
   ask(bi('What is the fairest result for the street?','ما أعدل نتيجة لأهل الدرب؟'),words('Youssef loses the order|Everyone stays silent and unhappy|Quiet after the night prayer, and two neighbours help him by day','يخسر يوسف الطلبية|يسكت الجميع وهم مستاؤون|هدوء بعد صلاة العشاء، ومساعدة من جارين في النهار'),2,bi('A good solution cares about both sides: the neighbours who need rest and the neighbour who needs help.','الحل الحسن يراعي الطرفين: الجيران الذين يحتاجون إلى الراحة والجار الذي يحتاج إلى المساعدة.'))
  ],
  lesson:bi('Ask before you judge, speak in private, and look for an answer both sides can live with.','اسأل قبل أن تحكم، وتحدّث على انفراد، وابحث عن حل يرضي الطرفين.'),
  source:bi('Sahih al-Bukhari 6019','صحيح البخاري 6019')},

 {id:'jar-small-acts',world:'jar',type:'knowledge',who:'zahra',value:bi('Good character every day','حسن الخلق كل يوم'),
  title:bi('Small Acts, Great Weight','أعمال صغيرة ووزن كبير'),
  steps:[
   say('zahra','When my knees were young I ran up these steps. Now I notice every loose stone, and every hand that moves one. Let us see what you know about small acts.','حين كانت ركبتاي قويتين كنت أصعد هذا الدرج ركضًا. أما الآن فألاحظ كل حجر غير ثابت، وكل يد تزيحه. لنرَ ما تعرفه عن الأعمال الصغيرة.'),
   task('acts','match',bi('Who needs what?','من يحتاج إلى ماذا؟'),bi('Pair each neighbour with the small act that helps most.','صِل كل جار بالعمل الصغير الأنفع له.'),bi('Picture each person’s morning.','تخيّل صباح كل واحد منهم.'),words('A neighbour using a cane|A neighbour who is ill|A child who is new here|A short visit and a hot drink|A clear path to the door|An invitation to play','جارة تستعين بعصا|جار مريض|طفل جديد في الحيّ|زيارة قصيرة ومشروب دافئ|ممر خالٍ حتى الباب|دعوة إلى اللعب'),[4,3,5]),
   ask(bi('In Sahih al-Bukhari 2989, what is counted as charity?','في صحيح البخاري 2989، ما الذي يُعدّ صدقة؟'),words('Only giving money|Removing something harmful from the road|Only large projects','إعطاء المال فقط|إزالة الأذى عن الطريق|المشاريع الكبيرة فقط'),1,bi('The same hadith also counts a good word and fairness between two people. Charity is wider than money.','ويعدّ الحديث نفسه الكلمة الطيبة والعدل بين اثنين صدقة. فالصدقة أوسع من المال.')),
   ask(bi('Which neighbours does Quran 4:36 ask us to treat well?','بمن توصي الآية 36 من سورة النساء من الجيران؟'),words('Only relatives|Only the house next door|Neighbours both near and far','الأقارب فقط|البيت الملاصق فقط|الجار القريب والجار البعيد'),2,bi('The verse names the near neighbour and the distant one, together with parents, relatives, orphans and people in need.','تذكر الآية الجار القريب والجار البعيد مع الوالدين والأقارب واليتامى والمساكين.')),
   ask(bi('How strongly was the neighbour’s right stressed in Sahih al-Bukhari 6014?','إلى أي حد أكّد حديث صحيح البخاري 6014 حقّ الجار؟'),words('So often that the Prophet ﷺ thought neighbours might be given a share of inheritance|It was mentioned only once|It applies only during travel','حتى ظنّ النبي ﷺ أن الجار سيكون له نصيب من الميراث|ذُكر مرة واحدة فقط|هو خاص بالسفر'),0,bi('Jibril kept advising him about the neighbour, again and again. That shows how heavy this right is.','ظلّ جبريل يوصيه بالجار مرة بعد مرة، وهذا يبيّن عِظم هذا الحق.')),
   ask(bi('You see broken glass on the path, and you are late. What is the best choice?','رأيت زجاجًا مكسورًا في الطريق وأنت متأخر. ما أفضل تصرّف؟'),words('Step over it|Make it safe, or tell an adult nearby|Take a photo and walk on','تتخطاه|تؤمّن المكان أو تخبر شخصًا بالغًا قريبًا|تلتقط صورة وتمضي'),1,bi('It takes a minute and may protect someone you will never meet. Do not pick up glass with bare hands.','لن يأخذ منك إلا دقيقة، وقد يحمي شخصًا لن تعرفه أبدًا. ولا تلمس الزجاج بيدك.'))
  ],
  lesson:bi('No kind act is too small to matter. A clear path, a visit or a good word can change someone’s day.','لا يوجد عمل طيب صغير. ممر آمن أو زيارة أو كلمة حسنة قد تغيّر يوم إنسان.'),
  source:bi('Quran 4:36 · Sahih al-Bukhari 2989, 6014','سورة النساء 36 · صحيح البخاري 2989 و6014')},

 {id:'jar-letters',world:'jar',type:'interactive',who:'ilyas',value:bi('Keeping a trust','حفظ الأمانة'),
  title:bi('Letters on the Wind','رسائل في مهبّ الريح'),
  steps:[
   go('salim','Meet Ilyas beside Uncle Salim','قابل إلياس بجانب العم سالم'),
   say('ilyas','I was carrying the post and flying my kite. I know. One gust and the letters were everywhere! They are closed, and they must stay closed. Will you help me find them?','كنت أحمل البريد وأطيّر طائرتي الورقية. أعرف، أعرف. هبّة واحدة وتطايرت الرسائل! إنها مغلقة ويجب أن تبقى مغلقة. هل تساعدني في العثور عليها؟'),
   collect(['tree','fountain','quay','garden'],[bi('A letter with a leaf stamp','رسالة عليها ختم ورقة شجر'),bi('A letter that smells of bread','رسالة تفوح منها رائحة الخبز'),bi('A letter with a splash of canal water','رسالة عليها رذاذ من القناة'),bi('A letter dusted with clay','رسالة عليها غبار طين')],'Search the neighbourhood for four letters','ابحث عن أربع رسائل في الحيّ'),
   task('letters','match',bi('Whose letter?','لمن هذه الرسالة؟'),bi('The names are smudged. Match each letter to its owner without opening it.','الأسماء ممحوّة. صِل كل رسالة بصاحبها دون أن تفتحها.'),bi('Think about what each person touches every day.','فكّر فيما يلمسه كل واحد منهم كل يوم.'),words('Leaf stamp|Smell of bread|Dusted with clay|Youssef the tile maker|Amina the gardener|The baker','ختم ورقة شجر|رائحة الخبز|غبار طين|يوسف صانع الزليج|أمينة البستانية|الخبّاز'),[4,5,3]),
   say('ilyas','And the wet one was mine all along. Thank you for not reading them. Next time I will carry the letters first and fly the kite after.','أما الرسالة المبللة فكانت لي منذ البداية. شكرًا لأنك لم تقرأها. في المرة القادمة سأوصل الرسائل أولًا ثم أطيّر الطائرة.')
  ],
  lesson:bi('A closed letter is a trust. You finished the job and kept everyone’s privacy.','الرسالة المغلقة أمانة. أتممت المهمة وحفظت خصوصية الجميع.'),
  source:null},

 // ------------------------------------------------------------------ AL-ILM
 {id:'ilm-page',world:'ilm',type:'story',who:'omar',value:bi('Truthfulness with knowledge','الأمانة العلمية'),
  title:bi('The Page With No Name','الصفحة التي بلا اسم'),
  steps:[
   say('omar','Come in, quietly. On Thursdays I help in the library. This morning a loose page was lying on the reading desk. It makes a great claim, and the students have already copied it twelve times.','ادخل بهدوء. أساعد في المكتبة كل خميس. وُجدت هذا الصباح ورقة منفردة على منضدة القراءة، فيها ادعاء كبير، وقد نسخها الطلاب اثنتي عشرة مرة.'),
   say('omar','It says that one scholar built this whole city in a single night. No author. No date. One student told me, “But it is beautiful, so let us keep it.”','تقول إن عالمًا واحدًا بنى هذه المدينة كلها في ليلة واحدة. لا مؤلف ولا تاريخ. وقال لي أحد الطلاب: «لكنها جميلة، فلنحتفظ بها».'),
   task('page','sequence',bi('Before you pass it on','قبل أن تنقلها'),bi('Put the librarian’s checks in order.','رتّب خطوات التحقق كما يفعل أمين المكتبة.'),bi('You need to know where it came from before you can compare it.','عليك أن تعرف مصدرها قبل أن تقارنها بغيرها.'),words('Compare it with other trusted books|Ask who wrote it and when|Share it with its source, or mark it as unproven','قارنها بكتب موثوقة أخرى|اسأل من كتبها ومتى|انشرها مع مصدرها، أو اكتب أنها غير مثبتة'),[1,0,2]),
   say('omar','It was the opening of a children’s story. A good story, but not history. We placed it on the story shelf, and the twelve copies now say “tale” at the top.','كانت بداية قصة للأطفال. قصة جميلة، لكنها ليست تاريخًا. وضعناها في رفّ القصص، وكُتبت كلمة «حكاية» أعلى النسخ الاثنتي عشرة.'),
   ask(bi('What was the real problem with the page?','ما المشكلة الحقيقية في الورقة؟'),words('It was shared as fact without a source|It was handwritten|It was too short','نُشرت كحقيقة دون مصدر|كُتبت بخط اليد|كانت قصيرة جدًا'),0,bi('A story is welcome when we call it a story. The harm began when people passed it on as history.','القصة مرحّب بها حين نسمّيها قصة. بدأ الضرر حين تناقلها الناس كأنها تاريخ.')),
   ask(bi('What does Quran 49:6 ask of people who receive doubtful news?','ماذا تطلب الآية 6 من سورة الحجرات عند وصول خبر مشكوك فيه؟'),words('To repeat it quickly|To verify it before acting|To ignore all news forever','أن نردده بسرعة|أن نتثبّت قبل التصرف|أن نتجاهل الأخبار كلها'),1,bi('The verse warns that people may be harmed, and that we may regret it, when we act on news we did not check.','تحذّر الآية من أن يتأذى الناس ثم نندم حين نتصرف بناءً على خبر لم نتحقق منه.')),
   ask(bi('A friend sends a “hadith” with no reference. What is the careful response?','أرسل لك صديق «حديثًا» بلا مصدر. ما التصرف المتأني؟'),words('Forward it because the meaning is nice|Change the words to make it clearer|Ask for the source and check it before sharing','تعيد إرساله لأن معناه جميل|تغيّر كلماته ليصبح أوضح|تسأل عن مصدره وتتحقق قبل نشره'),2,bi('A good meaning does not prove that something was said. Attribute words only when you know where they come from.','حسن المعنى لا يثبت نسبة القول. لا تنسب كلامًا إلا إذا عرفت مصدره.')),
   ask(bi('You discover that you shared something wrong. What now?','اكتشفت أنك نشرت معلومة خاطئة. ماذا تفعل؟'),words('Delete it silently|Correct it clearly for the same people|Wait until someone complains','تحذفها بصمت|تصححها بوضوح لمن وصلتهم|تنتظر حتى يعترض أحد'),1,bi('A clear correction repairs the trust. Everyone makes mistakes. Honest people also mend them.','التصحيح الواضح يعيد الثقة. كلنا نخطئ، والصادق يصلح خطأه.'))
  ],
  lesson:bi('Knowledge is a trust. Ask where it came from, say what is uncertain, and correct your mistakes.','العلم أمانة. اسأل عن المصدر، وبيّن ما لم يثبت، وصحّح أخطاءك.'),
  source:bi('Quran 49:6 · The story is fictional','سورة الحجرات 6 · القصة خيالية')},

 {id:'ilm-market',world:'ilm',type:'story',who:'hiba',value:bi('Generosity and dignity','الكرم وعزة النفس'),
  title:bi('Show Me the Market','دلّوني على السوق'),
  steps:[
   say('hiba','This shelf holds stories of Madinah. Sit down. This one is about two men who became brothers in a day.','يحمل هذا الرف قصص المدينة المنورة. اجلس معي. هذه قصة رجلين صارا أخوين في يوم واحد.'),
   say('hiba','The Muslims who left Makkah arrived with almost nothing. In Madinah, the Prophet ﷺ paired them with people of the city as brothers. Abd al-Rahman ibn Awf was paired with Sa‘d ibn al-Rabi‘, one of the wealthy Ansar.','وصل المسلمون المهاجرون من مكة ولا يملكون شيئًا يُذكر. وفي المدينة آخى النبي ﷺ بينهم وبين أهلها. فآخى بين عبد الرحمن بن عوف وسعد بن الربيع، وكان من أغنياء الأنصار.'),
   say('hiba','Sa‘d offered to share his wealth with him. Abd al-Rahman prayed for blessing for him and his family, and asked to be shown the market. He traded, and came back with what he had earned.','عرض سعد عليه أن يقاسمه ماله. فدعا له عبد الرحمن بالبركة في أهله وماله، وطلب أن يدلّوه على السوق. فتاجر وعاد بما كسب.'),
   ask(bi('What did Sa‘d offer his new brother?','ماذا عرض سعد على أخيه الجديد؟'),words('A letter of advice|A short visit|A share of his own wealth','رسالة نصيحة|زيارة قصيرة|نصيبًا من ماله'),2,bi('He offered to divide what he had with a man he had only just met.','عرض أن يقاسم ماله رجلًا لم يعرفه إلا قبل وقت قصير.')),
   ask(bi('How did Abd al-Rahman answer?','كيف ردّ عبد الرحمن؟'),words('He thanked him with a prayer and asked the way to the market|He was offended|He took everything','شكره بالدعاء وسأل عن طريق السوق|غضب من العرض|أخذ كل شيء'),0,bi('He honoured the offer and chose to work. Accepting help and standing on your own feet can both be done with grace.','قدّر العرض واختار العمل. قبول المساعدة والاعتماد على النفس يمكن أن يكونا كلاهما بأدب.')),
   ask(bi('Who were the Ansar?','من هم الأنصار؟'),words('Merchants from Yemen|The people of Madinah who supported the newcomers|The leaders of Makkah','تجار من اليمن|أهل المدينة الذين ناصروا المهاجرين|سادة مكة'),1,bi('Ansar means helpers. Those who migrated are called the Muhajirun.','سُمّوا أنصارًا لأنهم نصروا إخوانهم. أما القادمون من مكة فهم المهاجرون.')),
   ask(bi('A new student arrives in your class after moving from another country. What follows this example best?','انضم إلى صفك طالب جديد قادم من بلد آخر. ما التصرف الأقرب إلى هذه القصة؟'),words('Do all his work for him|Show him around and introduce him to others|Wait to see if he manages','تنجز كل واجباته عنه|ترافقه في المكان وتعرّفه إلى الآخرين|تنتظر لترى إن كان سيتدبر أمره'),1,bi('Good help opens a door and keeps a person’s dignity. Showing someone “the market” can be the best gift.','المساعدة الحسنة تفتح بابًا وتحفظ الكرامة. وقد تكون أفضل هدية أن تدلّ الإنسان على الطريق.'))
  ],
  lesson:bi('True generosity makes room for a person’s dignity. Give freely, and help others to stand.','الكرم الحق يحفظ كرامة الإنسان. أعطِ بسخاء، وساعد غيرك على الوقوف على قدميه.'),
  source:bi('Sahih al-Bukhari 2048, 2049','صحيح البخاري 2048 و2049')},

 {id:'ilm-timeline',world:'ilm',type:'knowledge',who:'omar',value:bi('Knowing the Seerah','معرفة السيرة'),
  title:bi('The Timeline Shelf','رفّ الأحداث'),
  steps:[
   say('omar','The Seerah shelf collapsed! Four great volumes are on the floor. A library can survive dust, but not the wrong order.','سقط رفّ السيرة! أربعة مجلدات كبيرة على الأرض. تحتمل المكتبة الغبار، لكنها لا تحتمل الترتيب الخاطئ.'),
   task('timeline','sequence',bi('Rebuild the shelf','أعد بناء الرفّ'),bi('Return the four volumes to the shelf, from the earliest event to the latest.','أعد المجلدات الأربعة إلى الرف من الأقدم إلى الأحدث.'),bi('The migration came after the first revelation, and before Badr.','جاءت الهجرة بعد أول الوحي وقبل بدر.'),words('The Battle of Badr|The first revelation in the Cave of Hira|The conquest of Makkah|The Hijra to Madinah','غزوة بدر|أول الوحي في غار حراء|فتح مكة|الهجرة إلى المدينة'),[1,3,0,2]),
   ask(bi('Where was the Prophet ﷺ when the first revelation came?','أين كان النبي ﷺ حين نزل أول الوحي؟'),words('In the Cave of Hira|In Madinah|At the well of Badr','في غار حراء|في المدينة المنورة|عند بئر بدر'),0,bi('He used to withdraw to the Cave of Hira, near Makkah, to worship. Sahih al-Bukhari 3 describes it.','كان يخلو للعبادة في غار حراء قرب مكة، كما في صحيح البخاري 3.')),
   ask(bi('Which event marks year one of the Islamic calendar?','أي حدث تبدأ به السنة الأولى في التقويم الهجري؟'),words('The conquest of Makkah|The birth of the Prophet ﷺ|The Hijra','فتح مكة|مولد النبي ﷺ|الهجرة'),2,bi('The Companions counted the years from the Hijra, as Sahih al-Bukhari 3934 notes. It matches 622 CE.','عدّ الصحابة السنين من الهجرة، كما في صحيح البخاري 3934. ويوافق ذلك عام 622م.')),
   ask(bi('Which city did the Muslims migrate to in the Hijra?','إلى أي مدينة هاجر المسلمون؟'),words('Damascus|Madinah|Baghdad','دمشق|المدينة المنورة|بغداد'),1,bi('It was known as Yathrib. Baghdad was founded more than a century later.','كانت تُعرف بيثرب. أما بغداد فبُنيت بعد ذلك بأكثر من قرن.')),
   ask(bi('Two books give different years for an event. What would a good historian do?','يذكر كتابان سنتين مختلفتين لحدث واحد. ماذا يفعل المؤرخ الجيد؟'),words('Choose the nicer book|Compare the sources and say that they differ|Average the two years','يختار الكتاب الأجمل|يقارن المصادر ويبيّن أنها تختلف|يحسب متوسط السنتين'),1,bi('Saying “the sources differ” is not weakness. It is honest scholarship.','قولنا «اختلفت المصادر» ليس ضعفًا، بل أمانة علمية.'))
  ],
  lesson:bi('When events are in order, we can see how patience led to change.','حين نرتب الأحداث نرى كيف قاد الصبر إلى التغيير.'),
  source:bi('Sahih al-Bukhari 3, 3934','صحيح البخاري 3 و3934')},

 {id:'ilm-scholars',world:'ilm',type:'interactive',who:'youssef',value:bi('Curiosity and heritage','الفضول والتراث'),
  title:bi('The Scholars’ Corridor','ممرّ العلماء'),
  steps:[
   say('youssef','I am laying tiles in this corridor, one panel for each scholar. The labels fell off, and the tiles are turned the wrong way. Help me, and watch your step!','أبلّط هذا الممر، ولكل عالم لوحة. سقطت البطاقات، واستدارت القطع في غير اتجاهها. ساعدني، وانتبه لخطواتك!'),
   task('scholars','match',bi('Name the panels','سمِّ اللوحات'),bi('Match each subject with the scholar known for writing about it.','صِل كل موضوع بالعالم الذي اشتهر بالكتابة فيه.'),bi('The word “algebra” comes from the title of a book, al-jabr.','كلمة «ألجبرا» مأخوذة من عنوان كتاب في الجبر.'),words('Algebra|How we see light|A travel journal across many lands|Ibn Battuta|Al-Khwarizmi|Ibn al-Haytham','الجبر|كيف نبصر الضوء|رحلة عبر بلاد كثيرة|ابن بطوطة|الخوارزمي|ابن الهيثم'),[4,5,3]),
   say('youssef','Ibn al-Haytham explained that we see because light reaches our eyes. Now the last panel: point all four arrows at the centre, so the light meets in the middle.','بيّن ابن الهيثم أننا نبصر لأن الضوء يصل إلى أعيننا. والآن اللوحة الأخيرة: وجّه الأسهم الأربعة نحو الوسط ليلتقي الضوء فيه.'),
   task('light','rotate',bi('Where the light meets','حيث يلتقي الضوء'),bi('Turn the four tiles so that every arrow points to the centre.','أدر القطع الأربع حتى يشير كل سهم إلى الوسط.'),bi('Each corner points diagonally inwards.','يشير كل ركن إلى الداخل بخط مائل.'),[],[1,2,0,3]),
   task('corridor','memory',bi('The corridor lamps','مصابيح الممر'),bi('The lamps flash in a pattern. Memorise it, hide it, then repeat it.','تضيء المصابيح بنمط معيّن. احفظه ثم أخفه وكرره.'),bi('Split the pattern into two groups of three.','قسّم النمط إلى مجموعتين من ثلاثة.'),words('Gold|Blue|Green','ذهبي|أزرق|أخضر'),[0,1,1,2,0,1])
  ],
  lesson:bi('Every scholar began with a question. Yours are welcome here too.','بدأ كل عالم بسؤال، وأسئلتك مرحّب بها هنا أيضًا.'),
  source:bi('Al-Khwarizmi, al-Jabr (c. 820) · Ibn al-Haytham, Kitab al-Manazir','الخوارزمي، الجبر والمقابلة (نحو 820م) · ابن الهيثم، كتاب المناظر')},

 // ------------------------------------------------------------------ AL-ARD
 {id:'ard-channel',world:'ard',type:'story',who:'amina',value:bi('Fair shares of water','عدالة توزيع الماء'),
  title:bi('The Last Garden on the Channel','آخر بستان على الساقية'),
  steps:[
   say('amina','Three gardens drink from this channel. Ours is the last one. This week the water reached us as a thread, and then it stopped.','تشرب من هذه الساقية ثلاثة بساتين، وبستاننا آخرها. وصلنا الماء هذا الأسبوع خيطًا رفيعًا ثم انقطع.'),
   say('amina','I walked upstream. The first gardener was filling a second pond, just in case. He was not a bad man. He simply could not see our dry trees from there.','مشيت نحو المنبع، فوجدت صاحب البستان الأول يملأ بركة ثانية احتياطًا. ليس رجلًا سيئًا، لكنه لا يرى أشجارنا العطشى من مكانه.'),
   task('channel','allocate',bi('Share the water hours','تقسيم ساعات الماء'),bi('The channel runs for 12 hours. The large orchard needs twice as many hours as the herb garden. The date palms need 3. Use every hour.','تجري الساقية 12 ساعة. يحتاج البستان الكبير إلى ضعف ساعات حديقة الأعشاب، ويحتاج النخيل إلى 3. وزّع الساعات كلها.'),bi('Set aside the 3 hours for the palms, then split the rest into three parts.','اعزل ساعات النخيل الثلاث، ثم اقسم الباقي إلى ثلاثة أجزاء.'),words('Large orchard|Herb garden|Date palms','البستان الكبير|حديقة الأعشاب|النخيل'),[6,3,3]),
   say('amina','We painted the hours on a stone where everyone can read them. The first gardener painted his own line. Yesterday he closed his gate early and called down to us, “Is it there yet?”','كتبنا الساعات على حجر يقرؤه الجميع، وكتب الجار الأول سطره بنفسه. وأمس أغلق بوابته مبكرًا ونادى: «هل وصلكم الماء؟».'),
   ask(bi('Why was the last garden dry?','لماذا جفّ آخر بستان؟'),words('The trees were too old|More was taken upstream than was needed|It had rained too much','كانت الأشجار كبيرة في السن|أُخذ عند المنبع أكثر من الحاجة|هطل مطر كثير'),1,bi('The extra pond looked harmless from where he stood. We often cannot see who lives downstream from our choices.','بدت البركة الإضافية بلا ضرر من مكانه. وكثيرًا ما لا نرى من يتأثر بخياراتنا.')),
   ask(bi('What does Sahih al-Bukhari 2353 teach about surplus water?','ماذا يعلّمنا صحيح البخاري 2353 عن الماء الزائد؟'),words('It should be sold at a high price|It should be poured away|It should not be withheld from others','يُباع بثمن مرتفع|يُسكب على الأرض|لا يُمنع عن الآخرين'),2,bi('The hadith forbids holding back water that is beyond your need when others depend on it.','ينهى الحديث عن منع الماء الزائد على الحاجة حين يحتاج إليه غيرك.')),
   ask(bi('Why did writing the hours on a stone help?','لماذا أفادت كتابة الساعات على الحجر؟'),words('Everyone could see the same fair agreement|It looked beautiful|It made the water faster','رأى الجميع الاتفاق العادل نفسه|كان شكله جميلًا|جعل الماء أسرع'),0,bi('Clear agreements prevent quarrels. The aflaj of Oman, a UNESCO World Heritage site, still depend on communities managing water together.','الاتفاق الواضح يمنع الخلاف. وما زالت أفلاج عُمان، وهي من التراث العالمي لليونسكو، تعتمد على إدارة الناس للماء معًا.')),
   ask(bi('At home, the tap runs while you brush your teeth. What is the closest lesson?','في بيتك يبقى الصنبور مفتوحًا وأنت تنظف أسنانك. ما الدرس الأقرب؟'),words('It is only a little water|Close it, because someone downstream needs it|Brush less often','إنه ماء قليل فقط|أغلقه، فهناك من يحتاج إليه بعدك|نظّف أسنانك مرات أقل'),1,bi('Small waste, repeated by many homes, empties the channel. Closing a tap is sharing too.','الهدر القليل إذا تكرر في بيوت كثيرة أفرغ الساقية. وإغلاق الصنبور مشاركة أيضًا.'))
  ],
  lesson:bi('Take what you need, and remember who drinks after you.','خذ ما تحتاج إليه، وتذكّر من يشرب بعدك.'),
  source:bi('Sahih al-Bukhari 2353 · UNESCO, Aflaj Irrigation Systems of Oman','صحيح البخاري 2353 · اليونسكو، نظم الري بالأفلاج في عُمان')},

 {id:'ard-well',world:'ard',type:'story',who:'ilyas',value:bi('Mercy to living things','الرحمة بالمخلوقات'),
  title:bi('The Cat Beside the Well','القطة بجانب البئر'),
  steps:[
   say('ilyas','Shh. Do you see her, behind the bucket? She comes at noon, when the stones are hot. She cannot reach the water, and people think she is a nuisance.','اخفض صوتك. هل تراها خلف الدلو؟ تأتي عند الظهر حين تسخن الحجارة. لا تستطيع الوصول إلى الماء، ويظنها الناس مزعجة.'),
   say('ilyas','My grandfather told me about a man who found a dog so thirsty that it was eating damp earth. The man climbed down into a well, filled his shoe with water, and carried it up for the dog.','حدّثني جدي عن رجل وجد كلبًا يأكل الثرى من شدة العطش. فنزل الرجل إلى بئر وملأ خفّه بالماء وحمله إلى الكلب.'),
   say('ilyas','So I made this: an old dish, a flat stone and some shade. She waits until I step back. That is all right. I did not do it so that she would like me.','لذلك صنعت هذا: طبق قديم وحجر مسطح وقليل من الظل. تنتظر حتى أبتعد، ولا بأس. لم أفعل ذلك لكي تحبني.'),
   ask(bi('What made the man in the hadith stop and help?','ما الذي دفع الرجل في الحديث إلى المساعدة؟'),words('He recognised the same thirst he had felt|Someone paid him|He was the owner of the dog','عرف العطش نفسه الذي شعر به|دفع له أحدهم مالًا|كان صاحب الكلب'),0,bi('He had just been very thirsty himself. Remembering our own hardship can open our eyes to others.','كان قد عطش عطشًا شديدًا قبل قليل. وتذكّر الشدة التي مررنا بها يفتح أعيننا على غيرنا.')),
   ask(bi('What was the answer when people asked about reward for helping animals?','ما الجواب حين سُئل عن الأجر في الإحسان إلى الحيوان؟'),words('Only for horses|There is none|There is reward for caring for any living creature','للخيل فقط|لا أجر فيه|في الإحسان إلى كل كائن حي أجر'),2,bi('Sahih al-Bukhari 2363 includes every living creature. Mercy is not only for people.','يشمل حديث صحيح البخاري 2363 كل كائن حي. فالرحمة ليست للبشر وحدهم.')),
   ask(bi('Why does Ilyas step back from the dish?','لماذا يبتعد إلياس عن الطبق؟'),words('He is afraid of cats|She feels safer, and the help is for her|He is already bored','يخاف من القطط|لتشعر بالأمان، فالمساعدة من أجلها|شعر بالملل'),1,bi('He thought about what she needed, not about being thanked. That is sincerity in a small act.','فكّر فيما تحتاجه هي لا في أن يُشكر. وهذا إخلاص في عمل صغير.')),
   ask(bi('You want to help the animals on your street in hot weather. What is the wisest way?','تريد مساعدة حيوانات شارعك في الحر. ما أحكم طريقة؟'),words('Chase them into the shade|Leave milk in the sun|Put clean water in the shade and change it daily','تطاردها نحو الظل|تترك لها حليبًا في الشمس|تضع ماءً نظيفًا في الظل وتبدّله كل يوم'),2,bi('Clean, fresh water is safe and useful. Do not touch an unknown animal, and ask an adult if one is hurt.','الماء النظيف المتجدد آمن ونافع. لا تلمس حيوانًا لا تعرفه، واسأل شخصًا بالغًا إن كان مصابًا.'))
  ],
  lesson:bi('Mercy has no minimum size. A dish of water in the shade is enough to begin.','لا حدّ أدنى للرحمة. يكفي أن تبدأ بطبق ماء في الظل.'),
  source:bi('Sahih al-Bukhari 2363','صحيح البخاري 2363')},

 {id:'ard-measure',world:'ard',type:'knowledge',who:'amina',value:bi('Using only what we need','الاكتفاء بقدر الحاجة'),
  title:bi('A Measure of Water','مقدار من الماء'),
  steps:[
   say('amina','Look at this little clay cup. Hold it in two hands. Now guess how many of these you use to wash your face at an open tap.','انظر إلى هذا الكوب الطيني الصغير، وأمسكه بيديك. والآن خمّن كم مرة تملؤه حين تغسل وجهك والصنبور مفتوح.'),
   task('measure','math',bi('The open tap','الصنبور المفتوح'),bi('An open tap gives 6 litres a minute. Amina closes it for 2 minutes at each of 5 daily prayers. How many litres does she save in a day?','يعطي الصنبور المفتوح 6 لترات في الدقيقة. تغلقه أمينة دقيقتين عند كل صلاة من الصلوات الخمس. كم لترًا توفّر في اليوم؟'),bi('Find the total minutes first, then multiply by 6.','احسب مجموع الدقائق أولًا ثم اضرب في 6.'),[],[60]),
   ask(bi('About how much water is the Prophet ﷺ reported to have used for wudu?','بأي مقدار من الماء رُوي أن النبي ﷺ كان يتوضأ؟'),words('A full bathtub|One mudd, a small measure|Ten buckets','حوض ممتلئ|مُدّ واحد، وهو مقدار صغير|عشرة دلاء'),1,bi('Sahih al-Bukhari 201 mentions one mudd for wudu. It is usually explained as about what two cupped hands hold.','يذكر صحيح البخاري 201 المُدّ للوضوء، ويُشرح عادة بأنه ملء الكفين تقريبًا.')),
   ask(bi('What balance does Quran 7:31 ask for?','إلى أي توازن تدعو الآية 31 من سورة الأعراف؟'),words('Eat and drink, but do not waste|Never enjoy food|Store as much as you can','كلوا واشربوا ولا تسرفوا|لا تستمتعوا بالطعام أبدًا|خزّنوا كل ما تستطيعون'),0,bi('The verse allows enjoyment and forbids excess. The problem is waste, not the blessing.','تبيح الآية الاستمتاع وتنهى عن الإسراف. المشكلة في الهدر لا في النعمة.')),
   ask(bi('A bird eats from a tree you planted. How does Sahih al-Bukhari 2320 describe this?','أكل طائر من شجرة غرستها. كيف يصف ذلك صحيح البخاري 2320؟'),words('As a loss|As bad luck|As charity for the one who planted it','خسارة|حظ سيئ|صدقة لمن غرسها'),2,bi('People, birds and animals that eat from it all add to the planter’s charity. Planting keeps giving.','كل إنسان أو طير أو بهيمة يأكل منها يكون صدقة للغارس. فالغرس عطاء مستمر.')),
   ask(bi('When is the best time to water a garden in summer?','ما أفضل وقت لسقي الحديقة في الصيف؟'),words('At noon, when the sun is strongest|Early morning or evening, when less water dries up|Only when the leaves have fallen','عند الظهر حين تشتد الشمس|في الصباح الباكر أو المساء حين يقل التبخر|بعد أن تتساقط الأوراق فقط'),1,bi('Cool hours give the soil time to drink. The same water goes further.','في الساعات المعتدلة تجد التربة وقتًا لتشرب، فينفع الماء نفسه أكثر.'))
  ],
  lesson:bi('Water is a blessing we share. Using less, with attention, is a form of thanks.','الماء نعمة نتشاركها. والاقتصاد فيه بوعي صورة من صور الشكر.'),
  source:bi('Quran 7:31 · Sahih al-Bukhari 201, 2320','سورة الأعراف 31 · صحيح البخاري 201 و2320')},

 {id:'ard-pipes',world:'ard',type:'interactive',who:'naima',value:bi('Restoring water','إعادة الماء'),
  title:bi('Bring the Water Home','أوصل الماء إلى القرية'),
  steps:[
   say('naima','The spring is full, but the village basin is dry. The clay pipes shifted in the last storm. Nine sections. If we turn them the right way, the water will do the rest.','النبع ممتلئ لكن حوض القرية جاف. تحرّكت الأنابيب الفخارية في العاصفة الأخيرة. تسع قطع، وإذا أدرناها في الاتجاه الصحيح تكفّل الماء بالباقي.'),
   task('pipes','pipes',bi('Nine clay pipes','تسعة أنابيب فخارية'),bi('Turn the pipes until water runs from the spring on the left to the basin on the right.','أدر الأنابيب حتى يجري الماء من النبع على اليسار إلى الحوض على اليمين.'),bi('Follow the blue water. The first pipe that stays dry is the one to turn.','اتبع الماء الأزرق. أول أنبوب يبقى جافًا هو الذي يحتاج إلى التدوير.'),[],[1,3,0,2,1,1,3,1,1],{grid:[10,12,6,6,9,5,3,10,10]}),
   say('naima','Listen! It is running. Now we have 10 full jars before the basin fills, and three homes that cannot wait.','اسمع! الماء يجري. لدينا الآن 10 جرار ممتلئة قبل أن يمتلئ الحوض، وثلاثة بيوت لا تستطيع الانتظار.'),
   task('jars','allocate',bi('Ten jars, three homes','عشر جرار وثلاثة بيوت'),bi('Share 10 jars. The clinic needs 5. The school needs one more than the bakery.','وزّع 10 جرار. تحتاج العيادة إلى 5، وتحتاج المدرسة إلى جرة أكثر من المخبز.'),bi('Give the clinic its jars first. Then share what is left.','أعطِ العيادة جرارها أولًا، ثم وزّع الباقي.'),words('Clinic|School|Bakery','العيادة|المدرسة|المخبز'),[5,3,2])
  ],
  lesson:bi('You repaired the channel first and then shared fairly. This village is part of the story. Real projects are shown only in My Impact, with their own status.','أصلحت الساقية أولًا ثم وزّعت بعدل. هذه القرية جزء من القصة. أما المشاريع فتظهر في «أثري» وحده، ولكل منها حالته.'),
  source:null},

 {id:'ard-rain',world:'ard',type:'interactive',who:'hiba',value:bi('Preparing together','الاستعداد معًا'),
  title:bi('Before the Rain','قبل المطر'),
  steps:[
   say('hiba','Clouds are sitting on the hills. Last year the water reached the second step. This year we have an afternoon to get ready, and every house can help.','الغيوم على التلال. في العام الماضي وصل الماء إلى الدرجة الثانية. أما هذا العام فأمامنا بعد الظهر لنستعد، وكل بيت يستطيع المساعدة.'),
   task('rain','sequence',bi('The flood plan','خطة الفيضان'),bi('Put the safety plan in order.','رتّب خطة السلامة.'),bi('Hear the warning first. Return only when it is safe.','اسمع التحذير أولًا، ولا تعد إلا حين يصبح المكان آمنًا.'),words('Move to high ground with your neighbours|Check the official warning|Return only when you are told it is safe|Pack documents, medicine and water','انتقل إلى مكان مرتفع مع جيرانك|تابع التحذير الرسمي|لا تعد إلا حين يُعلن أن المكان آمن|جهّز الأوراق والدواء والماء'),[1,3,0,2]),
   task('helpers','match',bi('Who helps with what?','من يساعد في ماذا؟'),bi('Give each helper the job that fits.','أعطِ كل مساعد المهمة المناسبة له.'),bi('Match the skill with the need.','صِل المهارة بالحاجة.'),words('A nurse|A driver|A student with a phone list|Takes older neighbours to the shelter|Prepares the medicine box|Calls every home','ممرضة|سائق|طالب لديه قائمة الأرقام|ينقل كبار السن إلى المأوى|تجهّز صندوق الأدوية|يتصل بكل بيت'),[4,3,5]),
   say('hiba','The rain came in the night, and nobody was alone. In a real flood, always follow your local authority and stay out of moving water.','نزل المطر ليلًا ولم يكن أحد وحده. وفي الفيضان الحقيقي اتبع دائمًا توجيهات الجهات المحلية وابتعد عن المياه الجارية.')
  ],
  lesson:bi('Care is also planning. A prepared street leaves nobody behind.','التخطيط من الرعاية. والشارع المستعد لا يترك أحدًا.'),
  source:null}
];
const taleById=id=>tales.find(tale=>tale.id===id);
const taleAsks=tale=>tale.steps.filter(step=>step.kind==='ask').length;
const taleDone=(p,id)=>Boolean(p.tales?.[id]?.done);
const taleCount=(p,type='',world='')=>tales.filter(x=>(!type||x.type===type)&&(!world||x.world===world)&&taleDone(p,x.id)).length;
