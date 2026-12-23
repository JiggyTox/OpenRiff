// The page's words. English lives in index.html; this file holds the Hebrew and the few lines scripts write.
const HE={
 shot:'פתיחת צילום המסך בגודל מלא',models:'קרדיטים למודלים בתלת-ממד',
 madeA:'נוצר ב-',madeB:'על ידי Jiggy',love:'אהבה',
 title:'OpenRiff, משחק קצב לגיטרה ל-Windows',
 skip:'דילוג לתוכן',nav:'בעמוד',navThemes:'ערכות נושא',navPlay:'לנגן ריף',navSongs:'שירים',navStage:'במה',navControllers:'גיטרות',getShort:'הורדה',
 what:'משחק קצב לגיטרה ל-Windows',
 lead:'לוחצים על חמישה סריגים בקצב של השירים שלכם, בגיטרת משחק או במקלדת.',
 get:'הורדה ל-Windows',free:'חינם',win:'Windows 10 ו-11',
 deck:'ערכת נושא',prev:'ערכת הנושא הקודמת',next:'ערכת הנושא הבאה',pause:'עצירת החלפת ערכות הנושא',
 themesH:'הרבה ערכות נושא לתפריטים ולבמה',
 themesP:'לכל אחת יש מסך בית, אותיות, מסלול תווים ותצוגת ניקוד משלה. בחרו אחת וגם העמוד הזה ישתנה.',
 view:'תצוגה',viewMenu:'מסך הבית',viewPlay:'בזמן שיר',
 playH:'נגנו ריף כאן בעמוד',
 playP:'לחצו על A S D F G כשהתווים מגיעים לטבעות. בטלפון מקישים על הטבעות. יש צליל.',
 start:'להתחיל את הריף',stop:'עצירה',score:'ניקוד',streak:'רצף',mult:'מכפיל',
 songsH:'שלושה מקורות לשירים',songsP:'יש במשחק ריף מובנה לאימון, אז אפשר לנגן עוד לפני שמוסיפים שירים.',
 libH:'תיקיית Clone Hero שלכם',libP:'בחרו את התיקייה ב-OpenRiff, והתרשימים יופיעו עם כל רמות הקושי שלהם.',
 bridgeH:'תרשימי קהילה מ-Bridge',bridgeP:'חפשו אמן או שיר מתוך המשחק, בחרו רמת קושי, הורידו ונגנו.',
 ytH:'תרשים שנוצר מ-YouTube',ytP:'OpenRiff מזהה את הגיטרה וכותב את התווים. כל מה שצריך לשם כך מגיע עם קובץ ההתקנה.',
 controllersH:'הביאו את הגיטרה שלכם',controllersP:'OpenRiff תומך בגיטרות Xbox ו-PlayStation, גיטרות Wii, גיטרות CRKD, גיטרות Revival Mod שעברו מודינג, ובגיטרות USB, Bluetooth, XInput, HID או מקלדת אחרות שאפשר למפות במסך הבקרים.',controllersKicker:'מוכן לבקרים',controllersTitle:'משחק אחד. כל גיטרה.',controllersBody:'חברו, צמדו או השתמשו במתאם. אפשר למפות מחדש את הפריטה, הוומי, ההטיה וכל סריג בלי לצאת מהשיר.',controllerXbox:'Xbox / PlayStation',controllerWii:'Wii',controllerCrkd:'CRKD',controllerRevival:'Revival Mod',
 featuresH:'המוזיקה שלכם, משחק אחד',featuresP:'מצאו שיר, הביאו תרשים, או תנו ל-OpenRiff ליצור תרשים מהופעת YouTube — ואז נגנו בלי לצאת מהמשחק ובלי לחפש באתרי צד שלישי.',featureSearchH:'חיפוש, הורדה, נגינה',featureSearchP:'החיפוש ב-YouTube וב-Bridge נמצא בתוך OpenRiff. בוחרים תרשים או רמת קושי, מורידים, והוא מופיע בספרייה ומוכן לנגינה.',featureChartH:'תרשים גיטרה חכם יותר',featureChartP:'שירי YouTube מנותחים כדי למצוא גיטרה, תזמון, אקורדים, HOPOs והחזקות, בזמן שהמיקס המלא ממשיך להתנגן.',featureLibraryH:'ספרייה אחת, כל המקורות',featureLibraryP:'תיקיות Clone Hero, תרשימי קהילה ושירים שנוצרו אוטומטית נמצאים ברשימה אחת עם חיפוש, רמות קושי ומסננים.',featureUpdateH:'עדכונים בלי כאב ראש',featureUpdateP:'OpenRiff בודק גרסאות חדשות מתוך המשחק, שומר על השירים וההגדרות, ומאפשר להתקין את הבנייה החדשה בלי לבנות מחדש את הספרייה.',
 stageH:'הרבה צווארים, צורות סריגים ותצוגות ניקוד',
 stageP:'השאירו את הסט שמגיע עם ערכת הנושא, או הרכיבו אחד משלכם. הרקעים זזים עם המוזיקה.',
 getH:'קובץ ההתקנה ל-Windows',
 need:'דרושים Windows 10 בגרסת 64 סיביות (21H1 ומעלה) או Windows 11, וכרטיס מסך עם DirectX 10.',
 q1:'Windows מציג אזהרה על מפרסם לא ידוע',a1:'קובץ ההתקנה עדיין לא חתום דיגיטלית, ולכן Windows לא יכול להציג מי יצר אותו. אם הורדתם אותו מהעמוד הזה, בחרו "מידע נוסף" ואז "הפעל בכל זאת".',
 q2:'צריך גיטרת משחק?',a2:'לא. המקלדת עובדת מיד, עם הסריגים על A S D F G. גיטרה תעבוד אם Windows מזהה אותה כג\'ויסטיק או כמקלדת, ואפשר להגדיר כל לחצן.',
 q3:'צריך הרשאות מנהל?',a3:'לא. המשחק מותקן רק עבור המשתמש שלכם ב-Windows.',
 q4:'איך מקבלים גרסאות חדשות?',a4:'המשחק מודיע על גרסה חדשה במסך הבית ומתעדכן בעצמו. השירים וההגדרות נשארים במקומם.',
 legal:'OpenRiff הוא משחק עצמאי, ואין לו קשר ל-Clone Hero, ל-Bridge או ל-YouTube.',all:'כל הגרסאות',fonts:'רישיונות הגופנים'
};
const SAY={
 en:{version:v=>'Version '+v,mb:n=>n+' MB',go:'Play!',again:'Play it again',done:(h,n)=>`You hit ${h} of ${n} notes.`,full:n=>`All ${n} notes. Full combo.`},
 he:{version:v=>'גרסה '+v,mb:n=>n+' מ"ב',go:'מנגנים!',again:'לנגן שוב',done:(h,n)=>`פגעתם ב-${h} מתוך ${n} תווים.`,full:n=>`כל ${n} התווים. קומבו מלא.`}
};
