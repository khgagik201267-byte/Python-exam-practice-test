/* Math: lessons, theory guide, and the paper builder (exact final-exam structure, 100 points). */
(function () {
  const T = (hy, en) => ({ hy, en }); const R = String.raw;
  const G = ACP.mathGeo, A = ACP.mathAlg;

  /* ---------- lessons ---------- */
  const TOPICS = {
    23: T('Ուղղի և հարթության տրման եղանակները', 'Ways to define a line and a plane'),
    24: T('Երկու ուղիղների փոխդասավորությունը', 'Two lines in space'),
    25: T('Ուղղի և հարթության փոխդասավորությունը', 'A line and a plane'),
    26: T('Երկու հարթությունների փոխդասավորությունը', 'Two planes'),
    27: T('Քառանիստ և զուգահեռանիստ', 'Tetrahedron and parallelepiped'),
    28: T('Հատույթներ', 'Sections'),
    1: T('Ամբողջ ցուցիչով աստիճան', 'Integer exponents'),
    2: T('Բազմանդամներ, Հորների սխեմա', 'Polynomials, Horner’s scheme'),
    5: T('Քառակուսի եռանդամ, Վիետի թեորեմ', 'Quadratic trinomial, Vieta'),
    6: T('Անհավասարումներ, միջակայքերի եղանակ', 'Inequalities, interval method'),
    7: T('Համակարգեր և համախմբեր', 'Systems and unions'),
    8: T('Կոորդինատներ (2D և 3D)', 'Coordinates (2D and 3D)'),
    9: T('Վեկտորներ, սկալյար արտադրյալ', 'Vectors, dot product'),
    11: T('Եռանկյուններ, զուգահեռագծեր, Թալես', 'Triangles, parallelograms, Thales'),
    14: T('Շրջանագծի հավասարում', 'Circle equation'),
    16: T('n-րդ աստիճանի արմատ', 'n-th root'),
    17: T('Ռացիոնալ ցուցիչով աստիճան', 'Rational exponents'),
    18: T('Ցուցչային հավասարումներ', 'Exponential equations'),
    19: T('Լոգարիթմներ', 'Logarithms'),
    20: T('Լոգարիթմական հավասարումներ', 'Logarithmic equations'),
    simp: T('Պարզեցումներ', 'Simplifications')
  };
  const GEO_T = [23, 24, 25, 26, 27, 28];

  /* ---------- theory guide: ELI5 first, then the formal version, an example, the traps ---------- */
  const GUIDE = {
    23: { eli5: T('Թուղթը (հարթությունը) կայուն դնելու համար պետք է երեք հենակետ, որոնք մեկ գծի վրա չեն՝ ինչպես եռոտանի աթոռը։', 'To rest a sheet (a plane) steadily you need three supports that are not on one line, like a three-legged stool.'),
      formal: [T('Երեք կետով, որոնք մեկ ուղղի վրա չեն, անցնում է միակ հարթություն։', 'Exactly one plane passes through three points not on one line.'),
        T('Հարթությունը որոշվում է նաև՝ ուղղով և նրան չպատկանող կետով, երկու հատվող ուղիղներով, երկու զուգահեռ ուղիղներով։', 'A plane is also defined by a line and a point not on it, by two intersecting lines, by two parallel lines.'),
        T('Եթե ուղղի երկու կետ հարթությունում են, ամբողջ ուղիղը հարթությունում է։ Երկու հարթություններ, որոնք ունեն ընդհանուր կետ, հատվում են ուղղով։', 'If two points of a line lie in a plane, the whole line does. Two planes with a common point meet along a line.')],
      traps: [T('Մեկ ուղղի վրա գտնվող 3 կետը հարթություն չի որոշում։', 'Three points on one line do not define a plane.'), T('Խաչվող ուղիղները հարթություն չեն որոշում։', 'Skew lines do not define a plane.')] },
    24: { eli5: T('Երկու երկար ձողեր տարածության մեջ կարող են հատվել, լինել զուգահեռ (ռելսերի պես) կամ անցնել իրար կողքով՝ առանց հանդիպելու (կամուրջ և ճանապարհ)՝ դրանք խաչվող են։', 'Two long rods can cross, run parallel (like rails) or pass by without meeting (a bridge over a road): those are skew.'),
      formal: [T('Ուղիղները կարող են լինել հատվող, զուգահեռ (մեկ հարթությունում, չհատվող) կամ խաչվող (մեկ հարթությունում չեն)։', 'Lines can intersect, be parallel (in one plane, not meeting) or be skew (not in one plane).'),
        T('Հայտանիշ. եթե մի ուղիղը հարթությունում է, իսկ մյուսը հատում է հարթությունը առաջինին չպատկանող կետում, ուղիղները խաչվող են։', 'Criterion: if one line lies in a plane and the other meets the plane at a point not on the first line, they are skew.'),
        T(R`$a \parallel b$, $b \parallel c$ ⇒ $a \parallel c$։`, R`$a \parallel b$, $b \parallel c$ ⇒ $a \parallel c$.`)],
      traps: [T('«Չեն հատվում» ≠ «զուգահեռ են»։', '“Do not meet” ≠ “parallel”.'), T('Խորանարդում ամեն կողի հետ 4 կող խաչվող է։', 'In a cube each edge has 4 skew edges.')] },
    25: { eli5: T('Մատիտը սեղանից վեր՝ սեղանին զուգահեռ է, եթե այն զուգահեռ է սեղանի վրա գծված որևէ գծի։', 'A pencil held above a table is parallel to it if it is parallel to some line drawn on the table.'),
      formal: [T('Ուղիղը հարթությանը կարող է պատկանել, հատել այն մեկ կետում կամ լինել զուգահեռ։', 'A line can lie in a plane, meet it at one point, or be parallel to it.'),
        T(R`Հայտանիշ. $a \not\subset \alpha$, $a \parallel b$, $b \subset \alpha$ ⇒ $a \parallel \alpha$։`, R`Criterion: $a \not\subset \alpha$, $a \parallel b$, $b \subset \alpha$ ⇒ $a \parallel \alpha$.`),
        T(R`Եթե $a \parallel \alpha$, ապա $a$-ով անցնող ցանկացած հարթություն $\alpha$-ն հատում է $a$-ին զուգահեռ ուղղով (սա հատույթների գլխավոր գործիքն է)։`, R`If $a \parallel \alpha$, every plane through $a$ cuts $\alpha$ along a line parallel to $a$ (the main tool for sections).`)],
      traps: [T('Հարթությանը զուգահեռ ուղիղը զուգահեռ չէ նրա բոլոր ուղիղներին։', 'A line parallel to a plane is not parallel to all its lines.')] },
    26: { eli5: T('Հատակը և առաստաղը զուգահեռ հարթություններ են։ Պատը դրանք կտրում է երկու զուգահեռ գծերով։', 'The floor and the ceiling are parallel planes. A wall cuts them along two parallel lines.'),
      formal: [T('Հայտանիշ. եթե մի հարթության երկու հատվող ուղիղներ զուգահեռ են մյուս հարթության երկու ուղիղների, հարթությունները զուգահեռ են։', 'Criterion: if two intersecting lines of one plane are parallel to two lines of another plane, the planes are parallel.'),
        T('Երկու զուգահեռ հարթություններ երրորդով հատելիս հատման գծերը զուգահեռ են։', 'Two parallel planes cut by a third plane give parallel lines.'),
        T('Զուգահեռ հարթությունների միջև զուգահեռ հատվածները հավասար են։ Հարթությանը չպատկանող կետով անցնում է միակ զուգահեռ հարթություն։', 'Parallel segments between parallel planes are equal. Exactly one parallel plane passes through a point outside a plane.')],
      traps: [T('Հայտանիշում ուղիղները պետք է հատվող լինեն։', 'The criterion needs intersecting lines.')] },
    27: { eli5: T('Քառանիստը եռանկյուն բուրգ է (4 եռանկյուն պատ)։ Զուգահեռանիստը «թեքված տուփ» է, որի 6 պատերը զուգահեռագծեր են։', 'A tetrahedron is a triangular pyramid (4 triangle walls). A parallelepiped is a “slanted box” with 6 parallelogram walls.'),
      formal: [T('Քառանիստ՝ 4 նիստ, 6 կող, 4 գագաթ։ Զուգահեռանիստ՝ 6 նիստ, 12 կող, 8 գագաթ։', 'Tetrahedron: 4 faces, 6 edges, 4 vertices. Parallelepiped: 6 faces, 12 edges, 8 vertices.'),
        T('Զուգահեռանիստի հանդիպակաց նիստերը զուգահեռ են և հավասար, անկյունագծերը հատվում են մեկ կետում և կիսվում։', 'Opposite faces of a parallelepiped are parallel and equal; the diagonals meet at one point and bisect each other.'),
        T(R`Ուղղանկյուն զուգահեռանիստ՝ $d=\sqrt{a^2+b^2+c^2}$, խորանարդ՝ $d=a\sqrt3$։`, R`Rectangular parallelepiped: $d=\sqrt{a^2+b^2+c^2}$; cube: $d=a\sqrt3$.`)],
      traps: [T(R`$a\sqrt2$-ը նիստի անկյունագիծն է, ոչ թե խորանարդի։`, R`$a\sqrt2$ is the face diagonal, not the cube diagonal.`)], fig: 'g-sec-box-diag-0' },
    28: { eli5: T('Պատկերացրեք՝ դանակով կտրում եք պանրի կտորը։ Կտրվածքի «հետքը» հատույթն է։ Յուրաքանչյուր նիստում դանակը թողնում է մեկ ուղիղ հատված։', 'Imagine cutting a block of cheese with a knife. The cut face is the section. In each face the knife leaves one straight segment.'),
      formal: [T('Միացնում ենք միայն մեկ նիստում գտնվող երկու կետ։', 'Join only two points that lie in the same face.'),
        T('Զուգահեռ նիստերում հետքերը զուգահեռ են։ Եթե հարթությունը զուգահեռ է կողին, այդ կողը պարունակող նիստերում հետքը զուգահեռ է կողին։', 'In parallel faces the traces are parallel. If the plane is parallel to an edge, the trace in a face containing that edge is parallel to it.'),
        T('Քառանիստի հատույթ՝ եռանկյուն կամ քառանկյուն, զուգահեռանիստի՝ 3-ից 6 կողմ։', 'A section of a tetrahedron is a triangle or quadrilateral; of a parallelepiped, 3 to 6 sides.')],
      traps: [T('Մի միացրեք տարբեր նիստերում գտնվող կետերը։', 'Do not join points in different faces.'), T('Միջնակետեր ⇒ միջին գիծ ⇒ կեսը (Թալես)։', 'Midpoints ⇒ midline ⇒ half (Thales).')], fig: 'g-sec-box-b1mn-0' },
    1: { eli5: T(R`Բացասական ցուցիչը նշանակում է «շրջել»՝ $2^{-3}=\frac18$, ոչ թե բացասական թիվ։`, R`A negative exponent means “flip”: $2^{-3}=\frac18$, not a negative number.`),
      formal: [T(R`$a^m a^n=a^{m+n}$, $\frac{a^m}{a^n}=a^{m-n}$, $(a^m)^n=a^{mn}$, $a^{-n}=\frac1{a^n}$, $a^0=1$։`, R`$a^m a^n=a^{m+n}$, $\frac{a^m}{a^n}=a^{m-n}$, $(a^m)^n=a^{mn}$, $a^{-n}=\frac1{a^n}$, $a^0=1$.`), T('Ամեն ինչ գրեք նույն հիմքով (2, 3, 5...)։', 'Write everything with one base (2, 3, 5…).')],
      traps: [T(R`$2^{-3}\ne-8$։`, R`$2^{-3}\ne-8$.`)] },
    2: { eli5: T('Հորների սխեման բազմանդամը $(x-a)$-ի բաժանելու արագ աղյուսակ է՝ «բազմապատկիր $a$-ով, գումարիր»։', 'Horner’s scheme is a quick table to divide by $(x-a)$: “multiply by $a$, add”.'),
      formal: [T('Բեզու՝ $P(x)$-ը $(x-a)$-ի բաժանելիս մնացորդը $P(a)$ է։', 'Bézout: dividing $P(x)$ by $(x-a)$ leaves the remainder $P(a)$.'), T('Ամբողջ արմատները ազատ անդամի բաժանարարներից են։', 'Integer roots divide the constant term.')],
      traps: [T('Բաց թողնված աստիճանի տեղում գրեք 0։', 'Write 0 for a missing power.'), T('$(x+2)$-ի դեպքում $a=-2$։', 'For $(x+2)$, $a=-2$.')] },
    5: { eli5: T('Վիետը թույլ է տալիս իմանալ արմատների գումարը և արտադրյալը՝ առանց դրանք գտնելու։', 'Vieta tells you the sum and the product of the roots without finding them.'),
      formal: [T('$x^2+px+q=0$ ⇒ $x_1+x_2=-p$, $x_1x_2=q$։', '$x^2+px+q=0$ ⇒ $x_1+x_2=-p$, $x_1x_2=q$.'), T('$x_1^2+x_2^2=(x_1+x_2)^2-2x_1x_2$։', '$x_1^2+x_2^2=(x_1+x_2)^2-2x_1x_2$.'), T('$ax^2+bx+c=a(x-x_1)(x-x_2)$։', '$ax^2+bx+c=a(x-x_1)(x-x_2)$.')],
      traps: [T(R`$x_1^2+x_2^2\ne(x_1+x_2)^2$։`, R`$x_1^2+x_2^2\ne(x_1+x_2)^2$.`), T('$x_1+x_2=-p$ (մինուսով)։', '$x_1+x_2=-p$ (with a minus).')] },
    6: { eli5: T('Միջակայքերի եղանակը «նշանների քարտեզ» է՝ զրոները բաժանում են ուղիղը մասերի, և յուրաքանչյուր մասում նշանը հաստատուն է։', 'The interval method is a “map of signs”: the zeros split the line into parts and the sign is constant on each part.'),
      formal: [T('Գտեք համարիչի և հայտարարի զրոները, դրեք առանցքի վրա, աջից նշանը $+$ է, ամեն կետում նշանը փոխվում է, բացի զույգ աստիճաններից։', 'Find the zeros of the numerator and denominator, put them on the line; the sign is $+$ on the right and flips at each point, except at even powers.'),
        T('Հայտարարի զրոները միշտ դատարկ (բաց) կետեր են։', 'Zeros of the denominator are always open points.'),
        T(R`Քառակուսի՝ $ax^2+bx+c$, $a>0$ ⇒ արմատների միջև $<0$, դրսում $>0$ ($a<0$՝ հակառակը)։`, R`Quadratic $ax^2+bx+c$, $a>0$ ⇒ $<0$ between the roots, $>0$ outside ($a<0$: the other way round).`),
        T(R`Մոդուլ՝ $|t|<c \Leftrightarrow -c<t<c$ (հատում), $|t|>c \Leftrightarrow t<-c$ կամ $t>c$ (միավորում), $c>0$։`, R`Modulus: $|t|<c \Leftrightarrow -c<t<c$ (intersection), $|t|>c \Leftrightarrow t<-c$ or $t>c$ (union), $c>0$.`)],
      traps: [T('Զույգ աստիճանի կետը ոչ խիստ անհավասարման դեպքում կարող է մտնել պատասխանի մեջ որպես առանձին կետ։', 'An even-power zero can belong to the answer as a single point (non-strict case).'), T('Մի բազմապատկեք հայտարարով առանց նշանը իմանալու։', 'Do not multiply by the denominator without knowing its sign.')] },
    7: { eli5: T('Համակարգ = «և» (հատում), համախումբ = «կամ» (միավորում)։', 'A system means “and” (intersection); a union means “or”.'),
      formal: [T('Լուծեք յուրաքանչյուր անհավասարումը և վերցրեք պատասխանների հատումը։', 'Solve each inequality and take the intersection of the answers.')],
      traps: [T('Փակագծերի տեսակը (կետը մտնո՞ւմ է)։', 'The type of bracket (is the point included?).')] },
    8: { eli5: T('Կոորդինատները կետի «հասցեն» են։ Միջնակետը հասցեների միջինն է։', 'Coordinates are a point’s “address”. The midpoint is the average of the addresses.'),
      formal: [T(R`$|AB|=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2+(z_2-z_1)^2}$, $M=\left(\frac{x_1+x_2}{2};\frac{y_1+y_2}{2};\frac{z_1+z_2}{2}\right)$։`, R`$|AB|=\sqrt{(x_2-x_1)^2+(y_2-y_1)^2+(z_2-z_1)^2}$, $M=\left(\frac{x_1+x_2}{2};\frac{y_1+y_2}{2};\frac{z_1+z_2}{2}\right)$.`)],
      traps: [T('Միջնակետում գումար է, ոչ թե տարբերություն։', 'The midpoint uses a sum, not a difference.'), T('Ուղիղ անկյունը ստուգեք սկալյար արտադրյալով (=0), ոչ թե «աչքով»։', 'Check a right angle with the dot product (=0), not by eye.')] },
    9: { eli5: T('Սկալյար արտադրյալը ցույց է տալիս, թե որքան են վեկտորները «նույն ուղղությամբ»։ 0 ⇒ ուղղահայաց են։', 'The dot product shows how much two vectors point the same way. 0 ⇒ perpendicular.'),
      formal: [T(R`$\vec a=\{x;y\}$ ⇒ $|\vec a|=\sqrt{x^2+y^2}$, $\ k\vec a+m\vec b=\{kx_1+mx_2;\ ky_1+my_2\}$։`, R`$\vec a=\{x;y\}$ ⇒ $|\vec a|=\sqrt{x^2+y^2}$, $\ k\vec a+m\vec b=\{kx_1+mx_2;\ ky_1+my_2\}$.`),
        T(R`$\vec a\cdot\vec b=x_1x_2+y_1y_2(+z_1z_2)=|\vec a||\vec b|\cos\varphi$ ⇒ $\cos\varphi=\dfrac{\vec a\cdot\vec b}{|\vec a||\vec b|}$։`, R`$\vec a\cdot\vec b=x_1x_2+y_1y_2(+z_1z_2)=|\vec a||\vec b|\cos\varphi$ ⇒ $\cos\varphi=\dfrac{\vec a\cdot\vec b}{|\vec a||\vec b|}$.`),
        T(R`Համագիծ՝ $\dfrac{x_1}{x_2}=\dfrac{y_1}{y_2}$. ուղղահայաց՝ $\vec a\cdot\vec b=0$։`, R`Collinear: $\dfrac{x_1}{x_2}=\dfrac{y_1}{y_2}$; perpendicular: $\vec a\cdot\vec b=0$.`)],
      traps: [T('Մի բազմապատկեք «խաչաձև»։', 'Do not multiply “crosswise”.'), T('Համագծության և ուղղահայացության պայմանները մի շփոթեք։', 'Do not mix up the collinear and perpendicular conditions.')] },
    11: { eli5: T('Թալեսը՝ «զուգահեռ գծերը կտրում են հավասար մասեր»։ Միջին գիծը հիմքի կեսն է։', 'Thales: “parallel lines cut equal pieces”. A midline is half the base.'),
      formal: [T('Զուգահեռագծի մակերես՝ $S=a h_a=b h_b$։', 'Parallelogram area: $S=a h_a=b h_b$.'), T('Նման եռանկյունների կողմերը համեմատական են, մակերեսները՝ $k^2$-ով։', 'Similar triangles: sides scale by $k$, areas by $k^2$.')],
      traps: [T('Բարձրությունը տարվում է համապատասխան կողմին։', 'Each height belongs to its own side.')] },
    14: { eli5: T('Շրջանագիծը բոլոր կետերն են, որոնք կենտրոնից նույն հեռավորության վրա են։', 'A circle is all points at the same distance from the centre.'),
      formal: [T('$(x-a)^2+(y-b)^2=R^2$, կենտրոն $(a;b)$։ Լրիվ քառակուսի՝ $x^2-2ax=(x-a)^2-a^2$։', '$(x-a)^2+(y-b)^2=R^2$, centre $(a;b)$. Completing the square: $x^2-2ax=(x-a)^2-a^2$.'),
        T(R`Ուղիղը շոշափում է շրջանագիծը ⇔ կենտրոնից ուղղի հեռավորությունը $R$ է՝ $d=\dfrac{|Ax_0+By_0+C|}{\sqrt{A^2+B^2}}=R$։ $Ox$-ը շոշափող՝ $R=|b|$, $Oy$-ը՝ $R=|a|$։`, R`A line touches the circle ⇔ its distance from the centre is $R$: $d=\dfrac{|Ax_0+By_0+C|}{\sqrt{A^2+B^2}}=R$. Touching $Ox$: $R=|b|$; touching $Oy$: $R=|a|$.`)],
      traps: [T('$(x+3)^2$ ⇒ $a=-3$։', '$(x+3)^2$ ⇒ $a=-3$.'), T('Աջ մասը $R^2$ է, ոչ թե $R$։', 'The right side is $R^2$, not $R$.')] },
    16: { eli5: T(R`$\sqrt[n]{a}$-ն այն թիվն է, որը $n$ անգամ իրենով բազմապատկելիս տալիս է $a$։`, R`$\sqrt[n]{a}$ is the number that gives $a$ when multiplied by itself $n$ times.`),
      formal: [T(R`Կենտ $n$՝ $\sqrt[n]{-a}=-\sqrt[n]{a}$։ Զույգ $n$՝ միայն $a\ge0$։`, R`Odd $n$: $\sqrt[n]{-a}=-\sqrt[n]{a}$. Even $n$: only $a\ge0$.`)],
      traps: [T(R`$\sqrt{x^2}=|x|$։`, R`$\sqrt{x^2}=|x|$.`)] },
    17: { eli5: T(R`$a^{\frac{m}{n}}$՝ նախ արմատ, հետո աստիճան։`, R`$a^{\frac{m}{n}}$: first the root, then the power.`),
      formal: [T(R`$a^{\frac{m}{n}}=\sqrt[n]{a^m}=\left(\sqrt[n]{a}\right)^m$, $a>0$։`, R`$a^{\frac{m}{n}}=\sqrt[n]{a^m}=\left(\sqrt[n]{a}\right)^m$, $a>0$.`)],
      traps: [T(R`$27^{\frac23}\ne18$։`, R`$27^{\frac23}\ne18$.`)] },
    18: { eli5: T('Ցուցչային հավասարման մեջ հարցնում ենք՝ «քանի՞ անգամ բազմապատկենք»։ Նույն հիմք ⇒ հավասար ցուցիչներ։', 'An exponential equation asks “how many times do we multiply?”. Same base ⇒ equal exponents.'),
      formal: [T('$a^{f(x)}=a^{g(x)}$ ⇒ $f(x)=g(x)$։ Նշանակում $t=a^x>0$։', '$a^{f(x)}=a^{g(x)}$ ⇒ $f(x)=g(x)$. Substitute $t=a^x>0$.')],
      traps: [T('$t=a^x$-ը չի կարող բացասական լինել։', '$t=a^x$ cannot be negative.')] },
    19: { eli5: T(R`$\log_a b$-ն հարցնում է՝ «$a$-ն ո՞ր աստիճանի բարձրացնենք, որ ստանանք $b$»։`, R`$\log_a b$ asks “to which power do we raise $a$ to get $b$?”.`),
      formal: [T(R`$\log_a(xy)=\log_a x+\log_a y$, $\log_a\frac{x}{y}=\log_a x-\log_a y$, $\log_a x^k=k\log_a x$, $\log_a b=\frac{\log_c b}{\log_c a}$։`, R`$\log_a(xy)=\log_a x+\log_a y$, $\log_a\frac{x}{y}=\log_a x-\log_a y$, $\log_a x^k=k\log_a x$, $\log_a b=\frac{\log_c b}{\log_c a}$.`)],
      traps: [T(R`$\log_a(x+y)\ne\log_a x+\log_a y$։`, R`$\log_a(x+y)\ne\log_a x+\log_a y$.`)] },
    20: { eli5: T('Լոգարիթմը «ապրում է» միայն դրական թվերի համար։ Միշտ սկսեք ՈԹ-ից և վերջում ստուգեք արմատները։', 'A logarithm only “lives” on positive numbers. Always start with the domain and check the roots at the end.'),
      formal: [T(R`ՈԹ՝ արգումենտ $>0$, հիմք $>0$, հիմք $\ne1$։ $\log_a f=\log_a g$ ⇒ $f=g$ (ՈԹ-ում)։`, R`Domain: argument $>0$, base $>0$, base $\ne1$. $\log_a f=\log_a g$ ⇒ $f=g$ (inside the domain).`)],
      traps: [T('Կողմնակի արմատները պետք է դեն նետել։', 'Extraneous roots must be thrown away.')] },
    simp: { eli5: T(R`Արմատները «թաքնված փոփոխականներ» են։ Նշանակեք $t=\sqrt[n]{x}$, և արտահայտությունը դառնում է սովորական կոտորակ։`, R`Roots are “hidden variables”. Put $t=\sqrt[n]{x}$ and the expression becomes an ordinary fraction.`),
      formal: [T('$a^3-b^3=(a-b)(a^2+ab+b^2)$, $a^3+b^3=(a+b)(a^2-ab+b^2)$, $a^2-b^2=(a-b)(a+b)$։', '$a^3-b^3=(a-b)(a^2+ab+b^2)$, $a^3+b^3=(a+b)(a^2-ab+b^2)$, $a^2-b^2=(a-b)(a+b)$.'),
        T('Կրճատեք, պարզեցրեք, միայն վերջում տեղադրեք $x$-ը։', 'Cancel and simplify; put in $x$ only at the end.')],
      traps: [T('Մի տեղադրեք թիվը սկզբում՝ հաշվարկը կդժվարանա։', 'Do not put the number in at the start: the arithmetic gets hard.')] }
  };

  /* ---------- items by id, by lesson ---------- */
  const ALL = [].concat(G.TF, G.MC, G.SECTS, A.MC, A.OPEN);
  const byId = {}; ALL.forEach(q => { byId[q.id] = q; });
  const inTopic = (tp) => ALL.filter(q => String(q.topic) === String(tp));

  /* ---------- the paper ---------- */
  const PLAN = [ // exact structure of the final (points must add up to 100)
    { sec: 'tf', n: 10, pts: 2 }, { sec: 'gmc', n: 2, pts: 5 }, { sec: 'sect', n: 1, pts: 20 },
    { sec: 'amc', n: 4, pts: 5 }, { sec: 'open', n: 3, pts: 10 }
  ];
  const SECTIONS = [
    { id: 'tf', label: T('Ճիշտ է / Սխալ է', 'True / False'), n: 10, each: '2' },
    { id: 'gmc', label: T('Թեստ (երկրաչափություն)', 'Multiple choice (geometry)'), n: 2, each: '5' },
    { id: 'sect', label: T('Հատույթի խնդիր', 'Section problem'), n: 1, each: '20' },
    { id: 'amc', label: T('Թեստ (հանրահաշիվ)', 'Multiple choice (algebra)'), n: 4, each: '5' },
    { id: 'open', label: T('Վարժություններ (լուծման ողջ ընթացքը)', 'Exercises (full solution)'), n: 3, each: '10' }
  ];
  /* A copy of an item ready for the engine: options shuffled (not for true/false), points set. */
  function ready(q, pts, r) {
    const c = Object.assign({}, q, { pts, lang: 'math' });
    if (q.type === 'mc' && !q.fixed) {
      const order = ACP.shuffle(q.o.map((o, i) => i), r);
      c.o = order.map(i => q.o[i]); c.a = order.indexOf(q.a);
    }
    if (q.type === 'sect') {
      const sh = q.parts[1]; const order = ACP.shuffle(sh.o.map((o, i) => i), r);
      c.parts = q.parts.slice(); c.parts[1] = Object.assign({}, sh, { o: order.map(i => sh.o[i]), keys: order.map(i => sh.keys[i]), a: order.indexOf(sh.a) });
    }
    return c;
  }
  /* Pick n from list, spread over lessons (round robin). */
  function spread(list, n, r) {
    const by = {}; ACP.shuffle(list, r).forEach(q => { (by[q.topic] = by[q.topic] || []).push(q); });
    const groups = ACP.shuffle(Object.values(by), r); const out = [];
    while (out.length < n && groups.some(g => g.length)) groups.forEach(g => { if (out.length < n && g.length) out.push(g.shift()); });
    return out;
  }
  /* The final's topic list (teacher's structure sheet): 14–17 powers and roots, logarithms, 2D vectors, the circle
     equation; 18–20 inequalities (rational, quadratic, modulus), cubic factoring, roots and simplifying, exponential and
     logarithmic equations, circle / tangent / vectors. Everything else stays in the lessons for practice. */
  const PAPER_MC_T = [1, 16, 17, 19, 9, 14];
  const PAPER_OPEN_SKIP = /^a-op-(dist|mid)-/;
  function paper(seed) {
    const r = ACP.rng(seed);
    const tfTrue = G.TF.filter(q => q.a === 0), tfFalse = G.TF.filter(q => q.a === 1);
    const tf = ACP.shuffle(spread(tfTrue, 5, r).concat(spread(tfFalse, 5, r)), r);
    const out = []
      .concat(tf.map(q => ready(q, 2, r)))
      .concat(spread(G.MC, 2, r).map(q => ready(q, 5, r)))
      .concat(ACP.shuffle(G.SECTS, r).slice(0, 1).map(q => ready(q, 20, r)))
      .concat(spread(A.MC.filter(q => PAPER_MC_T.includes(q.topic)), 4, r).map(q => ready(q, 5, r)))
      .concat(spread(A.OPEN.filter(q => !PAPER_OPEN_SKIP.test(q.id)), 3, r).map(q => ready(q, 10, r)));
    // the structure is fixed: check it every time
    const total = out.reduce((a, q) => a + q.pts, 0);
    PLAN.forEach(p => { const k = out.filter(q => q.section === p.sec); if (k.length !== p.n || k.some(q => q.pts !== p.pts)) throw new Error('math paper: wrong structure in ' + p.sec); });
    if (total !== 100) throw new Error('math paper: total ' + total);
    return out;
  }
  /* Practice set from ids (a lesson or the mistakes list): points scaled to 100. */
  function practice(ids, seed) {
    const r = ACP.rng(seed || 1);
    const qs = ACP.shuffle(ids.map(id => byId[id]).filter(Boolean), r);
    const pts = 100 / Math.max(1, qs.length);
    return qs.map(q => ready(q, pts, r));
  }

  ACP.registerBank('math', { TOPICS, GEO_T, GUIDE, SECTIONS, PLAN, ALL, byId, inTopic, paper, practice });
})();
