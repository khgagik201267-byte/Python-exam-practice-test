/* Math, Part I: stereometry (lessons 23–29). True/false statements, multiple choice, section problems.
   Text is Armenian and English; formulas use $...$ (KaTeX). Section problems are built from coordinates,
   so the shape, lengths, area and perimeter are computed, and tests/math-bank.js checks them again. */
(function () {
  const T = (hy, en) => ({ hy, en }); const R = String.raw;
  const M = ACP.math, V = M.V;

  /* ---------- true / false (lesson, statement, answer, why) ---------- */
  const TF = [
    [23, T('Երեք կետով, որոնք չեն գտնվում մեկ ուղղի վրա, անցնում է մեկ և միայն մեկ հարթություն։', 'Exactly one plane passes through three points that are not on one line.'), true, T('Ստերեոմետրիայի աքսիոմ։', 'An axiom of stereometry.')],
    [23, T('Երեք կամայական կետով միշտ անցնում է միայն մեկ հարթություն։', 'Exactly one plane always passes through any three points.'), false, T('Եթե երեք կետը մեկ ուղղի վրա են, դրանցով անցնում են անվերջ թվով հարթություններ։', 'If the three points are on one line, infinitely many planes pass through them.')],
    [23, T('Ուղղով և դրա վրա չգտնվող կետով անցնում է միակ հարթություն։', 'Exactly one plane passes through a line and a point not on it.'), true, T('Հարթության տրման եղանակներից մեկն է (աքսիոմի հետևանք)։', 'One of the ways to define a plane (a corollary of the axioms).')],
    [23, T('Երկու հատվող ուղիղներով անցնում է միակ հարթություն։', 'Exactly one plane passes through two intersecting lines.'), true, T('Հարթության տրման եղանակ։', 'A way to define a plane.')],
    [23, T('Երկու խաչվող ուղիղներով կարելի է անցկացնել հարթություն։', 'A plane can be drawn through two skew lines.'), false, T('Խաչվող ուղիղները մեկ հարթության մեջ չեն գտնվում ըստ սահմանման։', 'By definition, skew lines do not lie in one plane.')],
    [23, T('Եթե ուղղի երկու կետ պատկանում են հարթությանը, ապա ամբողջ ուղիղը պատկանում է այդ հարթությանը։', 'If two points of a line lie in a plane, the whole line lies in that plane.'), true, T('Ստերեոմետրիայի աքսիոմ։', 'An axiom of stereometry.')],
    [23, T('Երկու տարբեր հարթություններ կարող են ունենալ ճիշտ մեկ ընդհանուր կետ։', 'Two different planes can have exactly one common point.'), false, T('Եթե երկու հարթություններն ունեն ընդհանուր կետ, ապա դրանք հատվում են ուղղով (աքսիոմ)։', 'If two planes share a point, they meet along a whole line (axiom).')],
    [23, T('Երկու զուգահեռ ուղիղներով անցնում է միակ հարթություն։', 'Exactly one plane passes through two parallel lines.'), true, T('Զուգահեռ ուղիղները ըստ սահմանման գտնվում են մեկ հարթության մեջ, և այն միակն է։', 'Parallel lines lie in one plane by definition, and that plane is unique.')],
    [24, T('Տարածության մեջ երկու ուղիղ, որոնք չեն հատվում, անպայման զուգահեռ են։', 'In space, two lines that do not meet are always parallel.'), false, T('Դրանք կարող են լինել խաչվող՝ չհատվող և մեկ հարթության մեջ չգտնվող։', 'They can be skew: not meeting and not in one plane.')],
    [24, T('Խաչվող ուղիղները չունեն ընդհանուր կետ և չեն գտնվում մեկ հարթության մեջ։', 'Skew lines have no common point and do not lie in one plane.'), true, T('Խաչվող ուղիղների սահմանումն է։', 'This is the definition of skew lines.')],
    [24, T(R`Եթե $a \parallel b$ և $b \parallel c$, ապա $a \parallel c$ (տարածության մեջ էլ)։`, R`If $a \parallel b$ and $b \parallel c$, then $a \parallel c$ (in space too).`), true, T('Տարածության մեջ զուգահեռության տրանզիտիվություն։', 'Parallelism is transitive in space.')],
    [24, T('Եթե ուղիղներից մեկը գտնվում է հարթության մեջ, իսկ մյուսը հատում է այդ հարթությունը առաջինին չպատկանող կետում, ապա ուղիղները խաչվող են։', 'If one line lies in a plane and the other crosses the plane at a point not on the first line, the lines are skew.'), true, T('Խաչվող ուղիղների հայտանիշ։', 'The criterion for skew lines.')],
    [24, T('Խորանարդի $AB$ և $C_1D_1$ կողերը խաչվող են։', 'Edges $AB$ and $C_1D_1$ of a cube are skew.'), false, T(R`$AB \parallel DC \parallel D_1C_1$, ուրեմն $AB \parallel C_1D_1$։`, R`$AB \parallel DC \parallel D_1C_1$, so $AB \parallel C_1D_1$.`)],
    [24, T('Խորանարդի $AB$ և $CC_1$ կողերը խաչվող են։', 'Edges $AB$ and $CC_1$ of a cube are skew.'), true, T('$CC_1$-ը հատում է $(ABC)$ հարթությունը $C$ կետում, որը $AB$-ի վրա չէ (հայտանիշ)։', '$CC_1$ meets plane $(ABC)$ at $C$, which is not on $AB$ (criterion).')],
    [24, T('Խորանարդի $AA_1$ և $BC$ կողերը հատվում են։', 'Edges $AA_1$ and $BC$ of a cube intersect.'), false, T('Դրանք խաչվող են. $AA_1$-ը հատում է $(ABC)$-ն $A$-ում, որը $BC$-ի վրա չէ։', 'They are skew: $AA_1$ meets $(ABC)$ at $A$, which is not on $BC$.')],
    [24, T('Երկու ուղիղ, որոնք զուգահեռ են երրորդին, կարող են լինել խաչվող։', 'Two lines parallel to a third line can be skew.'), false, T('Տրանզիտիվության համաձայն դրանք զուգահեռ են միմյանց։', 'By transitivity they are parallel to each other.')],
    [25, T('Եթե ուղիղը զուգահեռ է հարթության մեջ գտնվող որևէ ուղղի (և չի պատկանում հարթությանը), ապա այն զուգահեռ է հարթությանը։', 'If a line (not in a plane) is parallel to some line in the plane, it is parallel to the plane.'), true, T('Ուղղի և հարթության զուգահեռության հայտանիշ։', 'The criterion of line–plane parallelism.')],
    [25, T('Եթե ուղիղը զուգահեռ է հարթությանը, ապա այն զուգահեռ է այդ հարթության յուրաքանչյուր ուղղի։', 'If a line is parallel to a plane, it is parallel to every line in that plane.'), false, T('Հարթության որոշ ուղիղների հետ այն խաչվող է։', 'With some lines of the plane it is skew.')],
    [25, T(R`Եթե $a \parallel \alpha$, ապա $a$-ով անցնող և $\alpha$-ն հատող ցանկացած հարթություն $\alpha$-ն հատում է $a$-ին զուգահեռ ուղղով։`, R`If $a \parallel \alpha$, every plane through $a$ that meets $\alpha$ cuts it along a line parallel to $a$.`), true, T('Թեորեմ. հենց սա է օգտագործվում հատույթներ կառուցելիս։', 'A theorem; this is exactly what is used to build sections.')],
    [25, T('Ուղիղը և հարթությունը կարող են ունենալ ճիշտ երկու ընդհանուր կետ։', 'A line and a plane can have exactly two common points.'), false, T('Երկու ընդհանուր կետի դեպքում ամբողջ ուղիղը պատկանում է հարթությանը (աքսիոմ)։', 'With two common points the whole line lies in the plane (axiom).')],
    [25, T('Զուգահեռանիստի $AA_1$ կողը զուգահեռ է $(BB_1C_1C)$ հարթությանը։', 'Edge $AA_1$ of a parallelepiped is parallel to plane $(BB_1C_1C)$.'), true, T(R`$AA_1 \parallel BB_1$, իսկ $BB_1 \subset (BB_1C_1C)$ (հայտանիշ)։`, R`$AA_1 \parallel BB_1$ and $BB_1 \subset (BB_1C_1C)$ (criterion).`)],
    [25, T('Զուգահեռանիստի $A_1C_1$ անկյունագիծը զուգահեռ է $(ABCD)$ հարթությանը։', 'Diagonal $A_1C_1$ of a parallelepiped is parallel to plane $(ABCD)$.'), true, T(R`$A_1C_1 \parallel AC$, $AC \subset (ABCD)$ (հայտանիշ)։`, R`$A_1C_1 \parallel AC$ and $AC \subset (ABCD)$ (criterion).`)],
    [25, T('Եթե երկու ուղիղ զուգահեռ են միևնույն հարթությանը, ապա դրանք զուգահեռ են միմյանց։', 'If two lines are parallel to the same plane, they are parallel to each other.'), false, T('Դրանք կարող են հատվել կամ խաչվել։', 'They can intersect or be skew.')],
    [26, T('Եթե մի հարթության երկու հատվող ուղիղներ համապատասխանաբար զուգահեռ են մյուս հարթության երկու ուղիղների, ապա հարթությունները զուգահեռ են։', 'If two intersecting lines of one plane are parallel to two lines of another plane, the planes are parallel.'), true, T('Երկու հարթությունների զուգահեռության հայտանիշ։', 'The criterion of plane–plane parallelism.')],
    [26, T('Եթե մի հարթության երկու զուգահեռ ուղիղներ զուգահեռ են մյուս հարթությանը, ապա հարթությունները զուգահեռ են։', 'If two parallel lines of one plane are parallel to another plane, the planes are parallel.'), false, T('Հայտանիշում ուղիղները պետք է հատվող լինեն, ոչ թե զուգահեռ։', 'The criterion needs intersecting lines, not parallel ones.')],
    [26, T('Երկու զուգահեռ հարթություններ երրորդով հատելիս հատման գծերը զուգահեռ են։', 'When two parallel planes are cut by a third plane, the lines of intersection are parallel.'), true, T('Զուգահեռ հարթությունների հատկություն։', 'A property of parallel planes.')],
    [26, T('Զուգահեռ հարթությունների միջև ընկած զուգահեռ ուղիղների հատվածները հավասար են։', 'Segments of parallel lines between parallel planes are equal.'), true, T('Զուգահեռ հարթությունների հատկություն (ստացվում է զուգահեռագիծ)։', 'A property of parallel planes (a parallelogram appears).')],
    [26, T('Հարթությանը չպատկանող կետով անցնում են այդ հարթությանը զուգահեռ երկու տարբեր հարթություններ։', 'Two different planes parallel to a given plane pass through a point outside it.'), false, T('Այդպիսի հարթությունը միակն է։', 'Such a plane is unique.')],
    [26, T('Զուգահեռանիստի $(AB_1C)$ և $(A_1DC_1)$ հարթությունները զուգահեռ են։', 'Planes $(AB_1C)$ and $(A_1DC_1)$ of a parallelepiped are parallel.'), true, T(R`$AC \parallel A_1C_1$ և $B_1C \parallel A_1D$, իսկ $AC$-ն ու $B_1C$-ն հատվում են (հայտանիշ)։`, R`$AC \parallel A_1C_1$ and $B_1C \parallel A_1D$, and $AC$, $B_1C$ intersect (criterion).`)],
    [26, T('Երկու հարթություններ, որոնք զուգահեռ են միևնույն ուղղին, զուգահեռ են միմյանց։', 'Two planes parallel to the same line are parallel to each other.'), false, T('Դրանք կարող են հատվել այդ ուղղին զուգահեռ ուղղով։', 'They can meet along a line parallel to that line.')],
    [26, T(R`Եթե $\alpha \parallel \beta$, ապա $\alpha$-ում գտնվող ցանկացած ուղիղ զուգահեռ է $\beta$-ին։`, R`If $\alpha \parallel \beta$, every line in $\alpha$ is parallel to $\beta$.`), true, T(R`Այն չի կարող հատել $\beta$-ն, քանի որ հարթությունները ընդհանուր կետ չունեն։`, R`It cannot meet $\beta$: the planes have no common point.`)],
    [27, T('Քառանիստն ունի 4 նիստ, 6 կող և 4 գագաթ։', 'A tetrahedron has 4 faces, 6 edges and 4 vertices.'), true, T('Բոլոր նիստերը եռանկյուններ են։', 'All its faces are triangles.')],
    [27, T('Զուգահեռանիստն ունի 6 նիստ, 12 կող և 8 գագաթ։', 'A parallelepiped has 6 faces, 12 edges and 8 vertices.'), true, T('Բոլոր նիստերը զուգահեռագծեր են։', 'All its faces are parallelograms.')],
    [27, T('Քառանիստն ունի 8 կող։', 'A tetrahedron has 8 edges.'), false, T('Քառանիստն ունի 6 կող։', 'A tetrahedron has 6 edges.')],
    [27, T('Զուգահեռանիստի հանդիպակաց նիստերը զուգահեռ են և հավասար։', 'Opposite faces of a parallelepiped are parallel and equal.'), true, T('Զուգահեռանիստի հատկություն։', 'A property of the parallelepiped.')],
    [27, T('Զուգահեռանիստի անկյունագծերը հատվում են մեկ կետում և այդ կետով կիսվում։', 'The diagonals of a parallelepiped meet in one point and bisect each other there.'), true, T('Զուգահեռանիստի հատկություն։', 'A property of the parallelepiped.')],
    [27, T('Զուգահեռանիստի բոլոր նիստերը ուղղանկյուններ են։', 'All faces of a parallelepiped are rectangles.'), false, T('Ընդհանուր դեպքում նիստերը զուգահեռագծեր են. ուղղանկյուններ են ուղղանկյուն զուգահեռանիստում։', 'In general the faces are parallelograms; they are rectangles in a rectangular parallelepiped.')],
    [27, T(R`Ուղղանկյուն զուգահեռանիստի անկյունագիծը $d=\sqrt{a^2+b^2+c^2}$ է։`, R`The diagonal of a rectangular parallelepiped is $d=\sqrt{a^2+b^2+c^2}$.`), true, T('Երկու անգամ կիրառվում է Պյութագորասի թեորեմը։', 'Pythagoras is used twice.')],
    [27, T(R`$a$ կողով խորանարդի անկյունագիծը $a\sqrt2$ է։`, R`The diagonal of a cube with edge $a$ is $a\sqrt2$.`), false, T(R`$a\sqrt2$-ը նիստի անկյունագիծն է, խորանարդինը՝ $a\sqrt3$։`, R`$a\sqrt2$ is the face diagonal; the cube diagonal is $a\sqrt3$.`)],
    [27, T('Խորանարդը ուղղանկյուն զուգահեռանիստ է, որի բոլոր կողերը հավասար են։', 'A cube is a rectangular parallelepiped with all edges equal.'), true, T('Խորանարդի սահմանումն է։', 'The definition of a cube.')],
    [27, T('Քառանիստի ցանկացած երկու կող ունեն ընդհանուր գագաթ։', 'Any two edges of a tetrahedron have a common vertex.'), false, T('Հանդիպակաց կողերը (օր.՝ $AB$ և $CD$) ընդհանուր գագաթ չունեն և խաչվող են։', 'Opposite edges (e.g. $AB$ and $CD$) have no common vertex; they are skew.')],
    [27, T('Քառանիստն ունի 3 զույգ հանդիպակաց (խաչվող) կողեր։', 'A tetrahedron has 3 pairs of opposite (skew) edges.'), true, T('$AB$ և $CD$, $AC$ և $BD$, $AD$ և $BC$։', '$AB$ and $CD$, $AC$ and $BD$, $AD$ and $BC$.')],
    [28, T('Քառանիստի հատույթը կարող է լինել եռանկյուն կամ քառանկյուն։', 'A section of a tetrahedron can be a triangle or a quadrilateral.'), true, T('Քառանիստն ունի 4 նիստ, ուստի հատույթը 4-ից ավելի կողմ չունի։', 'A tetrahedron has 4 faces, so a section has at most 4 sides.')],
    [28, T('Քառանիստի հատույթը կարող է լինել հնգանկյուն։', 'A section of a tetrahedron can be a pentagon.'), false, T('Հատույթի յուրաքանչյուր կողմ ընկած է մեկ նիստում, իսկ նիստերը 4-ն են։', 'Each side of a section lies in one face, and there are only 4 faces.')],
    [28, T('Զուգահեռանիստի հատույթը կարող է լինել վեցանկյուն։', 'A section of a parallelepiped can be a hexagon.'), true, T('Զուգահեռանիստն ունի 6 նիստ. օրինակ՝ խորանարդի կանոնավոր վեցանկյուն հատույթը։', 'It has 6 faces; e.g. the regular hexagon section of a cube.')],
    [28, T('Զուգահեռանիստի հատույթը կարող է լինել յոթանկյուն։', 'A section of a parallelepiped can be a heptagon.'), false, T('Նիստերը 6-ն են, ուստի հատույթը 6-ից ավելի կողմ չի ունենա։', 'There are 6 faces, so a section has at most 6 sides.')],
    [28, T('Եթե հատող հարթությունը հատում է զուգահեռանիստի երկու հանդիպակաց նիստերը, ապա հատման հատվածները զուգահեռ են։', 'If the cutting plane meets two opposite faces of a parallelepiped, the cut segments are parallel.'), true, T('Հանդիպակաց նիստերը զուգահեռ հարթություններում են, իսկ երրորդ հարթությունը դրանք հատում է զուգահեռ ուղիղներով։', 'Opposite faces lie in parallel planes, and a third plane cuts them along parallel lines.')],
    [28, T('Հատույթի կողմերը կարող են անցնել պատկերի ներսով՝ նիստերից դուրս։', 'Sides of a section can run through the inside of the solid, off the faces.'), false, T('Հատույթի բոլոր կողմերը գտնվում են մարմնի նիստերի վրա։', 'All sides of a section lie on the faces of the solid.')],
    [28, T('Խորանարդի հատույթը կարող է լինել հավասարակողմ եռանկյուն։', 'A section of a cube can be an equilateral triangle.'), true, T('Օրինակ՝ $(A_1BD)$ հարթությամբ հատույթը. կողմերը նիստերի հավասար անկյունագծեր են։', 'E.g. the section by $(A_1BD)$: its sides are equal face diagonals.')],
    [28, T('Եթե հատող հարթությունը զուգահեռ է քառանիստի կողին, ապա այդ կողը պարունակող նիստերում հատման գծերը զուգահեռ են այդ կողին։', 'If the cutting plane is parallel to an edge of a tetrahedron, the cut lines in the faces containing that edge are parallel to the edge.'), true, T('Ուղիղը զուգահեռ է հարթությանը ⇒ դրանով անցնող հարթությունը հատում է զուգահեռ ուղղով։', 'Line ∥ plane ⇒ a plane through the line cuts along a parallel line.')],
    [28, T('Եռանկյան միջին գիծը հավասար է հիմքի կեսին և զուգահեռ է նրան։', 'The midline of a triangle is half the base and parallel to it.'), true, T('Միջին գծի թեորեմ (Թալեսի թեորեմի հետևանք)։', 'The midline theorem (from Thales).')],
    [28, T('Եթե անկյան մի կողմի վրա տեղադրված են հավասար հատվածներ և դրանց ծայրերով տարված են զուգահեռ ուղիղներ, ապա մյուս կողմի վրա նույնպես ստացվում են հավասար հատվածներ։', 'If equal segments are laid on one side of an angle and parallel lines are drawn through their ends, equal segments appear on the other side too.'), true, T('Թալեսի թեորեմ։', 'Thales’ theorem.')],
    [28, T('Քառանիստի հատույթը, որը զուգահեռ է երկու հանդիպակաց կողերին, զուգահեռագիծ է։', 'A section of a tetrahedron parallel to two opposite edges is a parallelogram.'), true, T('Հանդիպակաց կողմերը զուգահեռ են նույն կողին, ուստի զուգահեռ են միմյանց։', 'Opposite sides are parallel to the same edge, so they are parallel to each other.')],
    [28, T('Հատույթ կառուցելու համար կարելի է միացնել ցանկացած երկու կետ, որոնք գտնվում են տարբեր նիստերում։', 'To build a section you may join any two points that lie in different faces.'), false, T('Կարելի է միացնել միայն միևնույն նիստում գտնվող երկու կետ։', 'You may join only two points that lie in the same face.')],
    [28, T('Կանոնավոր քառանիստի հատույթը, որն անցնում է չորս կողերի միջնակետերով, քառակուսի է։', 'A section of a regular tetrahedron through the midpoints of four edges is a square.'), true, T('Կողմերը միջին գծեր են ($a/2$), իսկ կանոնավոր քառանիստի հանդիպակաց կողերը ուղղահայաց են։', 'Its sides are midlines ($a/2$), and opposite edges of a regular tetrahedron are perpendicular.')],
    [28, T('Խորանարդի $ABCD$ հիմքին զուգահեռ հատույթը շեղանկյուն է, որը քառակուսի չէ։', 'A section of a cube parallel to its base $ABCD$ is a rhombus that is not a square.'), false, T('Այն հավասար է հիմքին՝ քառակուսի է։', 'It equals the base: a square.')],
    [24, T('Եթե երկու ուղիղ ընդհանուր կետ չունեն, ապա դրանք կամ զուգահեռ են, կամ խաչվող։', 'If two lines have no common point, they are either parallel or skew.'), true, T('Տարածության մեջ ուղիղների փոխդասավորության հնարավոր դեպքերն են։', 'These are the possible cases for two lines in space.')],
    [25, T('Եթե ուղիղը հատում է երկու զուգահեռ հարթություններից մեկը, ապա հատում է նաև մյուսը։', 'If a line meets one of two parallel planes, it meets the other one too.'), true, T('Զուգահեռ հարթությունների հատկություն։', 'A property of parallel planes.')],
    [26, T('Եթե երկու հարթություններ զուգահեռ են երրորդին, ապա դրանք զուգահեռ են միմյանց։', 'If two planes are parallel to a third plane, they are parallel to each other.'), true, T('Հարթությունների զուգահեռության տրանզիտիվություն։', 'Parallelism of planes is transitive.')],
    [27, T('Ուղղանկյուն զուգահեռանիստի բոլոր անկյունագծերը հավասար են։', 'All diagonals of a rectangular parallelepiped are equal.'), true, T(R`Յուրաքանչյուրը $\sqrt{a^2+b^2+c^2}$ է։`, R`Each equals $\sqrt{a^2+b^2+c^2}$.`)],
    [27, T('Զուգահեռանիստն ունի 6 անկյունագիծ։', 'A parallelepiped has 6 diagonals.'), false, T('Ունի 4 անկյունագիծ (հանդիպակաց գագաթները միացնող հատվածներ)։', 'It has 4 diagonals (segments joining opposite vertices).')],
    [23, T('Հարթությունը կարող է տրվել ուղղով և նրան չպատկանող կետով։', 'A plane can be given by a line and a point not on it.'), true, T('Հարթության տրման եղանակներից է։', 'One of the ways to define a plane.')],
    [28, T('Խորանարդի $AA_1C_1C$ անկյունագծային հատույթը քառակուսի է։', 'The diagonal section $AA_1C_1C$ of a cube is a square.'), false, T(R`Այն ուղղանկյուն է՝ $a$ և $a\sqrt2$ կողմերով։`, R`It is a rectangle with sides $a$ and $a\sqrt2$.`)]
    ,[24, T('Տարբեր հարթություններում գտնվող երկու ուղիղ միշտ խաչվող են։', 'Two lines that lie in different planes are always skew.'), false, T(R`Ոչ. օրինակ $AB$-ն և $A_1B_1$-ը տարբեր նիստերում են, բայց զուգահեռ են։`, R`No: e.g. $AB$ and $A_1B_1$ lie in different faces but are parallel.`)],
    [23, T('Ուղղով և նրա վրա գտնվող կետով անցնում է միակ հարթություն։', 'Exactly one plane passes through a line and a point on that line.'), false, T('Այդպիսի հարթությունները անվերջ շատ են. կետը պետք է ուղղի վրա չլինի։', 'There are infinitely many; the point must not be on the line.')],
    [25, T('Հարթությանը զուգահեռ ուղիղը ունի նրա հետ մեկ ընդհանուր կետ։', 'A line parallel to a plane has one common point with it.'), false, T('Զուգահեռ ուղիղը և հարթությունը ընդհանուր կետ չունեն։', 'A parallel line and plane have no common point.')],
    [26, T('Եթե մի հարթության մեկ ուղիղ զուգահեռ է մյուս հարթությանը, ապա հարթությունները զուգահեռ են։', 'If one line of a plane is parallel to another plane, the planes are parallel.'), false, T('Պետք են երկու հատվող ուղիղներ (հայտանիշ)։', 'Two intersecting lines are needed (criterion).')],
    [26, T('Երկու զուգահեռ հարթություններ երրորդ հարթությունը կարող է հատել հատվող ուղիղներով։', 'A third plane can cut two parallel planes along intersecting lines.'), false, T('Հատման գծերը միշտ զուգահեռ են։', 'The lines of intersection are always parallel.')],
    [27, T('Զուգահեռանիստն ունի 6 գագաթ։', 'A parallelepiped has 6 vertices.'), false, T('Ունի 8 գագաթ (6-ը նիստերի թիվն է)։', 'It has 8 vertices (6 is the number of faces).')],
    [27, T('Զուգահեռանիստի անկյունագծերը չեն հատվում։', 'The diagonals of a parallelepiped do not intersect.'), false, T('Դրանք հատվում են մեկ կետում և այդ կետով կիսվում։', 'They meet at one point and bisect each other there.')],
    [27, T('Քառանիստի նիստերը քառանկյուններ են։', 'The faces of a tetrahedron are quadrilaterals.'), false, T('Քառանիստի բոլոր 4 նիստերը եռանկյուններ են։', 'All 4 faces of a tetrahedron are triangles.')],
    [27, T(R`$2$, $3$, $6$ չափումներով ուղղանկյուն զուգահեռանիստի անկյունագիծը $11$ է։`, R`The diagonal of a rectangular parallelepiped with dimensions $2$, $3$, $6$ is $11$.`), false, T(R`$d=\sqrt{4+9+36}=7$. $11$-ը կողերի գումարն է։`, R`$d=\sqrt{4+9+36}=7$; $11$ is the sum of the edges.`)],
    [28, T('Խորանարդի հատույթը կարող է լինել ութանկյուն։', 'A section of a cube can be an octagon.'), false, T('Խորանարդն ունի 6 նիստ ⇒ առավելագույնը վեցանկյուն։', 'A cube has 6 faces ⇒ at most a hexagon.')],
    [28, T('Քառանիստի հիմքին զուգահեռ հատույթը քառանկյուն է։', 'A section of a tetrahedron parallel to its base is a quadrilateral.'), false, T('Այն եռանկյուն է՝ նման հիմքին։', 'It is a triangle similar to the base.')],
    [28, T('Եռանկյան միջին գիծը հավասար է այն կողմին, որին զուգահեռ է։', 'The midline of a triangle equals the side it is parallel to.'), false, T('Միջին գիծը այդ կողմի կեսն է։', 'The midline is half of that side.')],
    [28, T('Թալեսի թեորեմում անկյան կողմերը հատող ուղիղները պետք է ուղղահայաց լինեն։', 'In Thales’ theorem the lines that cut the sides of the angle must be perpendicular.'), false, T('Դրանք պետք է զուգահեռ լինեն։', 'They must be parallel.')],
    [24, T(R`Խորանարդի $AA_1$ և $CC_1$ կողերը խաչվող են։`, R`Edges $AA_1$ and $CC_1$ of a cube are skew.`), false, T(R`$AA_1 \parallel BB_1 \parallel CC_1$ ⇒ զուգահեռ են։`, R`$AA_1 \parallel BB_1 \parallel CC_1$ ⇒ they are parallel.`)],
    [25, T(R`Զուգահեռանիստի $AC_1$ անկյունագիծը զուգահեռ է $(ABCD)$ հարթությանը։`, R`Diagonal $AC_1$ of a parallelepiped is parallel to plane $(ABCD)$.`), false, T(R`$A \in (ABCD)$, ուստի $AC_1$-ը հատում է հարթությունը $A$ կետում։`, R`$A \in (ABCD)$, so $AC_1$ meets the plane at $A$.`)]
  ];

  /* ---------- multiple choice: fixed ones (lesson, question, options, right index, why) ---------- */
  const MCF = [
    [27, T('Քանի՞ կող ունի քառանիստը։', 'How many edges does a tetrahedron have?'), ['6', '4', '8', '12'], 0, T('Քառանիստն ունի 4 գագաթ, 6 կող, 4 նիստ։ 4-ը գագաթների/նիստերի թիվն է, 12-ը՝ զուգահեռանիստի կողերինը։', '4 vertices, 6 edges, 4 faces. 4 is the number of vertices/faces, 12 is for a parallelepiped.')],
    [27, T('Քանի՞ կող ունի զուգահեռանիստը։', 'How many edges does a parallelepiped have?'), ['12', '8', '6', '10'], 0, T('8-ը գագաթներն են, 6-ը՝ նիստերը։', '8 is the number of vertices, 6 the number of faces.')],
    [28, T('Առավելագույնը քանի՞ կողմ կարող է ունենալ զուգահեռանիստի հատույթը։', 'At most how many sides can a section of a parallelepiped have?'), ['6', '4', '5', '8'], 0, T('Յուրաքանչյուր կողմ ընկած է մեկ նիստում, իսկ նիստերը 6-ն են։ 8-ը գագաթների թիվն է։', 'Each side lies in one face and there are 6 faces. 8 is the number of vertices.')],
    [28, T('Ո՞ր պատկերը չի կարող լինել քառանիստի հատույթ։', 'Which figure cannot be a section of a tetrahedron?'), [T('հնգանկյուն', 'pentagon'), T('եռանկյուն', 'triangle'), T('զուգահեռագիծ', 'parallelogram'), T('սեղան', 'trapezoid')], 0, T('Քառանիստի հատույթը եռանկյուն է կամ քառանկյուն։', 'A section of a tetrahedron is a triangle or a quadrilateral.')],
    [24, T('Խորանարդի $ABCDA_1B_1C_1D_1$ ո՞ր կողն է խաչվող $AB$-ի հետ։', 'Which edge of cube $ABCDA_1B_1C_1D_1$ is skew to $AB$?'), ['$CC_1$', '$DC$', '$A_1B_1$', '$BB_1$'], 0, T('$DC$ և $A_1B_1$ զուգահեռ են $AB$-ին, $BB_1$-ը հատում է այն $B$-ում։', '$DC$ and $A_1B_1$ are parallel to $AB$; $BB_1$ meets it at $B$.')],
    [24, T('Քանի՞ կող է խաչվող խորանարդի տրված կողի հետ։', 'How many edges of a cube are skew to a given edge?'), ['4', '3', '6', '8'], 0, T('12 կողից՝ 1-ը ինքն է, 3-ը զուգահեռ են, 4-ը հատում են, մնում է 4 խաչվող։', 'Of 12 edges: the edge itself, 3 parallel, 4 intersecting — 4 are skew.')],
    [26, T('Զուգահեռանիստի ո՞ր հարթությունն է զուգահեռ $(AB_1C)$-ին։', 'Which plane of a parallelepiped is parallel to $(AB_1C)$?'), ['$(A_1DC_1)$', '$(A_1BD)$', '$(ACC_1)$', '$(BDD_1)$'], 0, T(R`$AC \parallel A_1C_1$, $B_1C \parallel A_1D$ ⇒ հայտանիշ։ Մյուսները հատում են $(AB_1C)$-ն։`, R`$AC \parallel A_1C_1$, $B_1C \parallel A_1D$ ⇒ criterion. The others meet $(AB_1C)$.`)],
    [23, T('Ո՞ր դեպքում հարթությունը միարժեքորեն որոշված չէ։', 'In which case is a plane NOT uniquely defined?'), [T('մեկ ուղղի վրա գտնվող 3 կետ', '3 points on one line'), T('երկու հատվող ուղիղ', 'two intersecting lines'), T('ուղիղ և նրան չպատկանող կետ', 'a line and a point not on it'), T('երկու զուգահեռ ուղիղ', 'two parallel lines')], 0, T('Մեկ ուղղի վրա գտնվող կետերով անցնում են անվերջ թվով հարթություններ։', 'Infinitely many planes pass through points on one line.')],
    [25, T(R`$a \parallel \alpha$, $\beta$-ն անցնում է $a$-ով և հատում է $\alpha$-ն $b$ ուղղով։ Ինչպե՞ս են դասավորված $a$-ն և $b$-ն։`, R`$a \parallel \alpha$; plane $\beta$ passes through $a$ and meets $\alpha$ along $b$. How are $a$ and $b$ placed?`), [T('զուգահեռ են', 'parallel'), T('հատվում են', 'intersecting'), T('խաչվող են', 'skew'), T('համընկնում են', 'the same line')], 0, T(R`Թեորեմ. $a$-ն և $b$-ն նույն $\beta$ հարթությունում են և չեն հատվում ($a$-ն ընդհանուր կետ չունի $\alpha$-ի հետ)։`, R`Theorem: $a$ and $b$ lie in $\beta$ and cannot meet ($a$ has no point in $\alpha$).`)],
    [28, T('Խորանարդի $(A_1BD)$ հատույթը ի՞նչ պատկեր է։', 'What figure is the section $(A_1BD)$ of a cube?'), [T('հավասարակողմ եռանկյուն', 'equilateral triangle'), T('ուղղանկյուն եռանկյուն', 'right triangle'), T('քառակուսի', 'square'), T('ուղղանկյուն', 'rectangle')], 0, T('$A_1B$, $BD$, $A_1D$ նիստերի հավասար անկյունագծեր են։', '$A_1B$, $BD$, $A_1D$ are equal face diagonals.')]
  ];

  /* ---------- multiple choice from numbers (computed, with typical-mistake options) ---------- */
  function mcNum() {
    const out = [];
    [[3, 4, 12], [2, 3, 6], [1, 4, 8], [2, 6, 9]].forEach(([a, b, c], k) => {
      const d = Math.sqrt(a * a + b * b + c * c);
      out.push({ id: `g-mc-diag-${k}`, topic: 27, q: T(R`Ուղղանկյուն զուգահեռանիստի չափումներն են $${a}$, $${b}$, $${c}$։ Գտեք անկյունագիծը։`, R`A rectangular parallelepiped has dimensions $${a}$, $${b}$, $${c}$. Find its diagonal.`),
        o: [`$${M.nice(d)}$`, `$${a + b + c}$`, `$${M.nice(Math.sqrt(a * a + b * b))}$`, `$${a * a + b * b + c * c}$`], a: 0,
        why: T(R`$d=\sqrt{a^2+b^2+c^2}=\sqrt{${a * a + b * b + c * c}}=${M.nice(d)}$։ Սխալներ. $a+b+c$ (գումարել են կողերը), հիմքի անկյունագիծը (մոռացել են $c$-ն), $d^2$ (մոռացել են արմատը)։`,
          R`$d=\sqrt{a^2+b^2+c^2}=\sqrt{${a * a + b * b + c * c}}=${M.nice(d)}$. Mistakes: $a+b+c$ (added the edges), the base diagonal (forgot $c$), $d^2$ (forgot the root).`) });
    });
    [2, 3, 5].forEach((a, k) => {
      out.push({ id: `g-mc-cube-${k}`, topic: 27, q: T(R`Խորանարդի կողը $${a}$ է։ Գտեք խորանարդի անկյունագիծը։`, R`A cube has edge $${a}$. Find the cube's diagonal.`),
        o: [`$${M.nice(a * Math.sqrt(3))}$`, `$${M.nice(a * Math.sqrt(2))}$`, `$${3 * a}$`, `$${3 * a * a}$`], a: 0,
        why: T(R`$d=a\sqrt3=${M.nice(a * Math.sqrt(3))}$։ $a\sqrt2$-ը նիստի անկյունագիծն է, $3a$-ն՝ կողերի գումար, $3a^2$-ին պակասում է արմատը։`, R`$d=a\sqrt3=${M.nice(a * Math.sqrt(3))}$. $a\sqrt2$ is a face diagonal, $3a$ adds edges, $3a^2$ is missing the root.`) });
    });
    [[10, 12], [14, 8], [6, 9]].forEach(([dc, ac], k) => {
      out.push({ id: `g-mc-mid-${k}`, topic: 28, q: T(R`$DABC$ քառանիստում $M$-ը և $N$-ը $DA$ և $DB$ կողերի միջնակետերն են, $AB=${ac}$։ Գտեք $MN$-ը։`, R`In tetrahedron $DABC$, $M$ and $N$ are the midpoints of $DA$ and $DB$, $AB=${ac}$. Find $MN$.`),
        o: [`$${M.nice(ac / 2)}$`, `$${ac}$`, `$${M.nice(ac / 3)}$`, `$${2 * ac}$`], a: 0,
        why: T(R`$MN$-ը $\triangle DAB$-ի միջին գիծն է ⇒ $MN=\frac{AB}{2}=${M.nice(ac / 2)}$ (Թալես)։ Մյուսները՝ միջին գծի սխալ բանաձևեր։`, R`$MN$ is the midline of $\triangle DAB$ ⇒ $MN=\frac{AB}{2}=${M.nice(ac / 2)}$ (Thales). The others use a wrong midline rule.`) });
    });
    [[3, 4], [6, 8], [5, 12]].forEach(([a, b], k) => {
      const ac = Math.hypot(a, b), c = k + 4;
      out.push({ id: `g-mc-dsec-${k}`, topic: 28, q: T(R`Ուղղանկյուն զուգահեռանիստում $AB=${a}$, $AD=${b}$, $AA_1=${c}$։ Գտեք $AA_1C_1C$ հատույթի մակերեսը։`, R`In a rectangular parallelepiped $AB=${a}$, $AD=${b}$, $AA_1=${c}$. Find the area of section $AA_1C_1C$.`),
        o: [`$${M.nice(ac * c)}$`, `$${a * b}$`, `$${(a + b) * c}$`, `$${a * b * c}$`], a: 0,
        why: T(R`Հատույթը ուղղանկյուն է՝ $AC=\sqrt{${a}^2+${b}^2}=${M.nice(ac)}$ և $AA_1=${c}$ կողմերով ⇒ $S=${M.nice(ac * c)}$։ Սխալներ. հիմքի մակերեսը, $(a+b)c$, ծավալը։`, R`The section is a rectangle with sides $AC=\sqrt{${a}^2+${b}^2}=${M.nice(ac)}$ and $AA_1=${c}$ ⇒ $S=${M.nice(ac * c)}$. Mistakes: base area, $(a+b)c$, the volume.`) });
    });
    return out;
  }

  /* ---------- section problems ---------- */
  const SPLIT = [5, 5, 5, 5]; // points of (ա) build, (բ) shape, (գ) length, (դ) area/perimeter
  const box = (a, b, c) => ({ A: [0, 0, 0], B: [a, 0, 0], C: [a, b, 0], D: [0, b, 0], A1: [0, 0, c], B1: [a, 0, c], C1: [a, b, c], D1: [0, b, c] });
  const BOXE = 'AB BC CD DA A1B1 B1C1 C1D1 D1A1 AA1 BB1 CC1 DD1', BOXH = 'CD DA DD1';
  const TETE = 'AB BC CA DA DB DC', TETH = 'CA';
  const BOXN = R`$ABCDA_1B_1C_1D_1$`;
  const sub = s => s.replace(/([A-Z])1/g, '$1_1');

  /* Each template: solid P, section points S (named), plane, polygon order, shape, steps,
     the length asked in (գ) and whether (դ) asks area or perimeter. */
  const TPL = [];
  // 1. Box, plane through midpoints of AB, AD parallel to AA1 -> rectangle MPKN
  TPL.push({ key: 'box-par-aa1', params: [[6, 8, 4, 'area'], [12, 5, 3, 'per'], [8, 6, 7, 'per']], make: ([a, b, c, fin]) => {
    const P = box(a, b, c); const S = { M: V.mid(P.A, P.B), N: V.mid(P.A, P.D) }; S.P = V.add(S.M, [0, 0, c]); S.K = V.add(S.N, [0, 0, c]);
    return { P, edges: BOXE, hidden: BOXH, S, plane: M.planeDir(S.M, S.N, V.sub(P.A1, P.A)), poly: ['M', 'P', 'K', 'N'], shape: 'rect', fin, len: ['M', 'N'], thales: true,
      q: T(R`Տրված է ${BOXN} ուղղանկյուն զուգահեռանիստը, $AB=${a}$, $AD=${b}$, $AA_1=${c}$։ $M$-ը և $N$-ը $AB$ և $AD$ կողերի միջնակետերն են։ Կառուցեք զուգահեռանիստի հատույթը $M$ և $N$ կետերով անցնող և $AA_1$-ին զուգահեռ $\alpha$ հարթությամբ։`,
        R`${BOXN} is a rectangular parallelepiped, $AB=${a}$, $AD=${b}$, $AA_1=${c}$. $M$ and $N$ are the midpoints of $AB$ and $AD$. Build the section by the plane $\alpha$ through $M$ and $N$ parallel to $AA_1$.`),
      steps: [T(R`$M, N \in \alpha$ և $M, N \in (ABC)$ ⇒ $\alpha \cap (ABC) = MN$ (հետքը հիմքում)։`, R`$M, N \in \alpha$ and $M, N \in (ABC)$ ⇒ $\alpha \cap (ABC) = MN$ (the trace in the base).`),
        T(R`$AA_1 \parallel \alpha$, $AA_1 \subset (AA_1B_1)$ ⇒ $\alpha \cap (AA_1B_1) = MP$, $MP \parallel AA_1$, $P \in A_1B_1$ (ուղիղը զուգահեռ է հարթությանը ⇒ հատման գիծը զուգահեռ է)։`, R`$AA_1 \parallel \alpha$, $AA_1 \subset (AA_1B_1)$ ⇒ $\alpha \cap (AA_1B_1) = MP$, $MP \parallel AA_1$, $P \in A_1B_1$ (line ∥ plane ⇒ the cut line is parallel).`),
        T(R`Նույն կերպ $(AA_1D_1)$-ում՝ $NK \parallel AA_1$, $K \in A_1D_1$։`, R`In the same way in $(AA_1D_1)$: $NK \parallel AA_1$, $K \in A_1D_1$.`),
        T(R`$(ABC) \parallel (A_1B_1C_1)$ ⇒ $PK \parallel MN$ (զուգահեռ հարթությունները երրորդով հատելիս)։ Հատույթը՝ $MPKN$։`, R`$(ABC) \parallel (A_1B_1C_1)$ ⇒ $PK \parallel MN$ (parallel planes cut by a third plane). The section is $MPKN$.`)],
      why: T(R`$MP \parallel NK$ և $MP = NK = AA_1$ ⇒ զուգահեռագիծ։ $AA_1 \perp (ABC)$ ⇒ $MP \perp MN$ ⇒ ուղղանկյուն։`, R`$MP \parallel NK$ and $MP = NK = AA_1$ ⇒ a parallelogram. $AA_1 \perp (ABC)$ ⇒ $MP \perp MN$ ⇒ a rectangle.`),
      lenWhy: T(R`$M$-ը և $N$-ը միջնակետեր են ⇒ $MN$-ը $\triangle ABD$-ի միջին գիծն է ⇒ $MN=\frac{BD}{2}=\frac{\sqrt{${a}^2+${b}^2}}{2}$ (Թալեսի թեորեմ)։`, R`$M$, $N$ are midpoints ⇒ $MN$ is the midline of $\triangle ABD$ ⇒ $MN=\frac{BD}{2}=\frac{\sqrt{${a}^2+${b}^2}}{2}$ (Thales).`),
      finWhy: fin === 'area' ? T(R`$S = MN \cdot MP$, $MP = AA_1 = ${c}$։`, R`$S = MN \cdot MP$, $MP = AA_1 = ${c}$.`) : T(R`$P = 2(MN + MP)$, $MP = AA_1 = ${c}$։`, R`$P = 2(MN + MP)$, $MP = AA_1 = ${c}$.`) };
  } });
  // 2. Square-based box, plane B1MN (M, N midpoints of AB, AD) -> isosceles trapezoid MND1B1
  TPL.push({ key: 'box-b1mn', params: [[6, 4, 'per'], [8, 3, 'area']], make: ([a, c, fin]) => {
    const P = box(a, a, c); const S = { M: V.mid(P.A, P.B), N: V.mid(P.A, P.D), B1: P.B1, D1: P.D1 };
    return { P, edges: BOXE, hidden: BOXH, S, plane: M.plane3(S.M, S.N, P.B1), poly: ['M', 'N', 'D1', 'B1'], shape: 'trap-iso', fin, len: ['M', 'B1'], thales: true,
      q: T(R`${BOXN} ուղղանկյուն զուգահեռանիստի հիմքը $${a}$ կողով քառակուսի է, $AA_1=${c}$։ $M$-ը և $N$-ը $AB$ և $AD$ կողերի միջնակետերն են։ Կառուցեք հատույթը $(B_1MN)$ հարթությամբ։`,
        R`The base of the rectangular parallelepiped ${BOXN} is a square with side $${a}$, $AA_1=${c}$. $M$ and $N$ are the midpoints of $AB$ and $AD$. Build the section by the plane $(B_1MN)$.`),
      steps: [T(R`$M, N \in (ABC)$ ⇒ $\alpha \cap (ABC) = MN$։`, R`$M, N \in (ABC)$ ⇒ $\alpha \cap (ABC) = MN$.`),
        T(R`$(ABC) \parallel (A_1B_1C_1)$ ⇒ վերին նիստում հետքը անցնում է $B_1$-ով և զուգահեռ է $MN$-ին։`, R`$(ABC) \parallel (A_1B_1C_1)$ ⇒ the trace in the top face goes through $B_1$ parallel to $MN$.`),
        T(R`$MN \parallel BD$ ($\triangle ABD$-ի միջին գիծ) և $BD \parallel B_1D_1$ ⇒ $MN \parallel B_1D_1$ ⇒ հետքը $B_1D_1$-ն է։`, R`$MN \parallel BD$ (midline of $\triangle ABD$) and $BD \parallel B_1D_1$ ⇒ $MN \parallel B_1D_1$ ⇒ the trace is $B_1D_1$.`),
        T(R`Միացնում ենք $MB_1$ ($(AA_1B_1)$ նիստում) և $ND_1$ ($(AA_1D_1)$ նիստում)։ Հատույթը՝ $MND_1B_1$։`, R`Join $MB_1$ (face $(AA_1B_1)$) and $ND_1$ (face $(AA_1D_1)$). The section is $MND_1B_1$.`)],
      why: T(R`$MN \parallel B_1D_1$, բայց $MN = \frac{B_1D_1}{2} \ne B_1D_1$ ⇒ սեղան։ $MB_1 = ND_1$ (հավասար ուղղանկյուն եռանկյուններ $MBB_1$ և $NDD_1$) ⇒ հավասարասրուն։`, R`$MN \parallel B_1D_1$ but $MN = \frac{B_1D_1}{2} \ne B_1D_1$ ⇒ a trapezoid. $MB_1 = ND_1$ (equal right triangles $MBB_1$, $NDD_1$) ⇒ isosceles.`),
      lenWhy: T(R`$\triangle MBB_1$-ում $MB=\frac{${a}}{2}$, $BB_1=${c}$ ⇒ $MB_1=\sqrt{MB^2+BB_1^2}$ (Պյութագորաս)։`, R`In $\triangle MBB_1$: $MB=\frac{${a}}{2}$, $BB_1=${c}$ ⇒ $MB_1=\sqrt{MB^2+BB_1^2}$ (Pythagoras).`),
      finWhy: fin === 'area' ? T(R`$B_1D_1=${a}\sqrt2$, $MN=\frac{${a}\sqrt2}{2}$, բարձրությունը $h=\sqrt{MB_1^2-\left(\frac{B_1D_1-MN}{2}\right)^2}$, $S=\frac{MN+B_1D_1}{2}\cdot h$։`, R`$B_1D_1=${a}\sqrt2$, $MN=\frac{${a}\sqrt2}{2}$, height $h=\sqrt{MB_1^2-\left(\frac{B_1D_1-MN}{2}\right)^2}$, $S=\frac{MN+B_1D_1}{2}\cdot h$.`)
        : T(R`$P = MN + B_1D_1 + 2MB_1$, $B_1D_1=${a}\sqrt2$, $MN=\frac{${a}\sqrt2}{2}$։`, R`$P = MN + B_1D_1 + 2MB_1$, $B_1D_1=${a}\sqrt2$, $MN=\frac{${a}\sqrt2}{2}$.`) };
  } });
  // 3. Tetrahedron DABC, DB ⟂ AB, DB ⟂ BC, BA = BC; plane through midpoint of BD parallel to (DAC) -> triangle of midlines
  TPL.push({ key: 'tet-mid-dac', params: [[8, 6, 12, 'area'], [5, 12, 8, 'per'], [10, 24, 16, 'area']], make: ([ba, bd, ac, fin]) => {
    const h = Math.sqrt(ba * ba - (ac / 2) ** 2);
    const P = { A: [0, h, 0], B: [ac / 2, 0, 0], C: [ac, h, 0], D: [ac / 2, 0, bd] };
    const S = { M: V.mid(P.B, P.D), P: V.mid(P.B, P.A), K: V.mid(P.B, P.C) };
    return { P, edges: TETE, hidden: TETH, S, plane: M.plane3(S.M, S.P, S.K), poly: ['M', 'P', 'K'], shape: 'tri-iso', fin, len: ['M', 'P'], thales: true,
      q: T(R`$DABC$ քառանիստում $\angle DBA=\angle DBC=90^\circ$, $BA=BC=${ba}$, $BD=${bd}$, $AC=${ac}$։ $M$-ը $BD$-ի միջնակետն է։ Կառուցեք հատույթը $M$-ով անցնող և $(DAC)$-ին զուգահեռ $\alpha$ հարթությամբ։`,
        R`In tetrahedron $DABC$, $\angle DBA=\angle DBC=90^\circ$, $BA=BC=${ba}$, $BD=${bd}$, $AC=${ac}$. $M$ is the midpoint of $BD$. Build the section by the plane $\alpha$ through $M$ parallel to $(DAC)$.`),
      steps: [T(R`$(DAC) \cap (DBA) = DA$, $\alpha \parallel (DAC)$ ⇒ $\alpha \cap (DBA) = MP$, $MP \parallel DA$ (զուգահեռ հարթությունները երրորդով հատելիս)։`, R`$(DAC) \cap (DBA) = DA$, $\alpha \parallel (DAC)$ ⇒ $\alpha \cap (DBA) = MP$, $MP \parallel DA$ (parallel planes cut by a third plane).`),
        T(R`$BM = MD$ և $MP \parallel DA$ ⇒ $BP = PA$ (Թալեսի թեորեմ)։`, R`$BM = MD$ and $MP \parallel DA$ ⇒ $BP = PA$ (Thales).`),
        T(R`Նույն կերպ $(DBC)$-ում՝ $MK \parallel DC$, $BK = KC$։`, R`In the same way in $(DBC)$: $MK \parallel DC$, $BK = KC$.`),
        T(R`Միացնում ենք $PK$-ն $(ABC)$-ում ($PK \parallel AC$)։ Հատույթը՝ $\triangle MPK$։`, R`Join $PK$ in $(ABC)$ ($PK \parallel AC$). The section is $\triangle MPK$.`)],
      why: T(R`Կողմերը միջին գծեր են. $MP=\frac{DA}{2}$, $MK=\frac{DC}{2}$, $PK=\frac{AC}{2}$։ $DA = DC$ (հավասար ուղղանկյուն եռանկյուններ $DBA$, $DBC$) ⇒ $MP = MK$ ⇒ հավասարասրուն եռանկյուն։`, R`The sides are midlines: $MP=\frac{DA}{2}$, $MK=\frac{DC}{2}$, $PK=\frac{AC}{2}$. $DA = DC$ (equal right triangles $DBA$, $DBC$) ⇒ $MP = MK$ ⇒ an isosceles triangle.`),
      lenWhy: T(R`$DA=\sqrt{BA^2+BD^2}=\sqrt{${ba}^2+${bd}^2}$, $MP=\frac{DA}{2}$ (միջին գիծ)։`, R`$DA=\sqrt{BA^2+BD^2}=\sqrt{${ba}^2+${bd}^2}$, $MP=\frac{DA}{2}$ (midline).`),
      finWhy: fin === 'area' ? T(R`$PK=\frac{${ac}}{2}$, $\triangle MPK$-ի բարձրությունը $h=\sqrt{MP^2-\left(\frac{PK}{2}\right)^2}$, $S=\frac{PK \cdot h}{2}$։`, R`$PK=\frac{${ac}}{2}$, the height of $\triangle MPK$ is $h=\sqrt{MP^2-\left(\frac{PK}{2}\right)^2}$, $S=\frac{PK \cdot h}{2}$.`)
        : T(R`$P = MP + MK + PK = \frac{DA + DC + AC}{2}$։`, R`$P = MP + MK + PK = \frac{DA + DC + AC}{2}$.`) };
  } });
  // 4. Cube, plane through midpoints of AB, BC, BB1 -> equilateral triangle
  TPL.push({ key: 'cube-corner-mid', params: [[4, 'area'], [6, 'per']], make: ([a, fin]) => {
    const P = box(a, a, a); const S = { M: V.mid(P.A, P.B), N: V.mid(P.B, P.C), K: V.mid(P.B, P.B1) };
    return { P, edges: BOXE, hidden: BOXH, S, plane: M.plane3(S.M, S.N, S.K), poly: ['M', 'N', 'K'], shape: 'tri-eq', fin, len: ['M', 'N'], thales: true,
      q: T(R`${BOXN} խորանարդի կողը $${a}$ է։ $M$, $N$, $K$ կետերը $AB$, $BC$, $BB_1$ կողերի միջնակետերն են։ Կառուցեք հատույթը $(MNK)$ հարթությամբ։`,
        R`Cube ${BOXN} has edge $${a}$. $M$, $N$, $K$ are the midpoints of $AB$, $BC$, $BB_1$. Build the section by the plane $(MNK)$.`),
      steps: [T(R`$M, N \in (ABC)$ ⇒ միացնում ենք $MN$-ը։`, R`$M, N \in (ABC)$ ⇒ join $MN$.`), T(R`$N, K \in (BB_1C_1)$ ⇒ միացնում ենք $NK$-ն։`, R`$N, K \in (BB_1C_1)$ ⇒ join $NK$.`),
        T(R`$M, K \in (AA_1B_1)$ ⇒ միացնում ենք $MK$-ն։ Հատույթը՝ $\triangle MNK$։`, R`$M, K \in (AA_1B_1)$ ⇒ join $MK$. The section is $\triangle MNK$.`)],
      why: T(R`$MN=\frac{AC}{2}$, $NK=\frac{B_1C}{2}$, $MK=\frac{AB_1}{2}$ (միջին գծեր), իսկ $AC=B_1C=AB_1$ (նիստերի անկյունագծեր) ⇒ հավասարակողմ եռանկյուն։`, R`$MN=\frac{AC}{2}$, $NK=\frac{B_1C}{2}$, $MK=\frac{AB_1}{2}$ (midlines), and $AC=B_1C=AB_1$ (face diagonals) ⇒ an equilateral triangle.`),
      lenWhy: T(R`$MN$-ը $\triangle ABC$-ի միջին գիծն է ⇒ $MN=\frac{AC}{2}=\frac{${a}\sqrt2}{2}$։`, R`$MN$ is the midline of $\triangle ABC$ ⇒ $MN=\frac{AC}{2}=\frac{${a}\sqrt2}{2}$.`),
      finWhy: fin === 'area' ? T(R`$S=\frac{\sqrt3}{4}MN^2$։`, R`$S=\frac{\sqrt3}{4}MN^2$.`) : T(R`$P=3 \cdot MN$։`, R`$P=3 \cdot MN$.`) };
  } });
  // 5. Cube, plane A1BD -> equilateral triangle with face diagonals
  TPL.push({ key: 'cube-a1bd', params: [[3, 'per'], [4, 'area']], make: ([a, fin]) => {
    const P = box(a, a, a); const S = { A1: P.A1, B: P.B, D: P.D };
    return { P, edges: BOXE, hidden: BOXH, S, plane: M.plane3(P.A1, P.B, P.D), poly: ['A1', 'B', 'D'], shape: 'tri-eq', fin, len: ['B', 'D'], thales: false,
      q: T(R`${BOXN} խորանարդի կողը $${a}$ է։ Կառուցեք հատույթը $(A_1BD)$ հարթությամբ։`, R`Cube ${BOXN} has edge $${a}$. Build the section by the plane $(A_1BD)$.`),
      steps: [T(R`$A_1, B \in (AA_1B_1)$ ⇒ $A_1B$։`, R`$A_1, B \in (AA_1B_1)$ ⇒ $A_1B$.`), T(R`$B, D \in (ABC)$ ⇒ $BD$։`, R`$B, D \in (ABC)$ ⇒ $BD$.`), T(R`$A_1, D \in (AA_1D_1)$ ⇒ $A_1D$։ Հատույթը՝ $\triangle A_1BD$։`, R`$A_1, D \in (AA_1D_1)$ ⇒ $A_1D$. The section is $\triangle A_1BD$.`)],
      why: T(R`$A_1B$, $BD$, $A_1D$ խորանարդի նիստերի անկյունագծեր են, ուստի հավասար են ⇒ հավասարակողմ եռանկյուն։`, R`$A_1B$, $BD$, $A_1D$ are face diagonals of the cube, so they are equal ⇒ an equilateral triangle.`),
      lenWhy: T(R`$BD=\sqrt{AB^2+AD^2}=${a}\sqrt2$ (Պյութագորաս)։`, R`$BD=\sqrt{AB^2+AD^2}=${a}\sqrt2$ (Pythagoras).`),
      finWhy: fin === 'area' ? T(R`$S=\frac{\sqrt3}{4}BD^2$։`, R`$S=\frac{\sqrt3}{4}BD^2$.`) : T(R`$P=3 \cdot BD$։`, R`$P=3 \cdot BD$.`) };
  } });
  // 6. Regular tetrahedron, plane through midpoints of AB, BC parallel to BD -> square
  TPL.push({ key: 'tet-reg-sq', params: [[6, 'area'], [10, 'per']], make: ([a, fin]) => {
    const P = { A: [0, a * Math.sqrt(3) / 2, 0], B: [a / 2, 0, 0], C: [a, a * Math.sqrt(3) / 2, 0] }; P.D = [a / 2, a * Math.sqrt(3) / 3, a * Math.sqrt(2 / 3)];
    const S = { K: V.mid(P.A, P.B), L: V.mid(P.B, P.C), Mm: V.mid(P.C, P.D), N: V.mid(P.A, P.D) };
    S.M = S.Mm; delete S.Mm;
    return { P, edges: TETE, hidden: TETH, S, plane: M.planeDir(S.K, S.L, V.sub(P.D, P.B)), poly: ['K', 'L', 'M', 'N'], shape: 'square', fin, len: ['K', 'L'], thales: true,
      q: T(R`$DABC$ կանոնավոր քառանիստի կողը $${a}$ է։ $K$-ն և $L$-ը $AB$ և $BC$ կողերի միջնակետերն են։ Կառուցեք հատույթը $K$ և $L$ կետերով անցնող և $BD$-ին զուգահեռ հարթությամբ։`,
        R`Regular tetrahedron $DABC$ has edge $${a}$. $K$ and $L$ are the midpoints of $AB$ and $BC$. Build the section by the plane through $K$ and $L$ parallel to $BD$.`),
      steps: [T(R`$K, L \in (ABC)$ ⇒ $KL$, $KL \parallel AC$ (միջին գիծ)։`, R`$K, L \in (ABC)$ ⇒ $KL$, $KL \parallel AC$ (midline).`),
        T(R`$BD \parallel \alpha$, $BD \subset (BCD)$ ⇒ $\alpha \cap (BCD) = LM \parallel BD$; $BL = LC$ ⇒ $CM = MD$ (Թալես)։`, R`$BD \parallel \alpha$, $BD \subset (BCD)$ ⇒ $\alpha \cap (BCD) = LM \parallel BD$; $BL = LC$ ⇒ $CM = MD$ (Thales).`),
        T(R`Նույն կերպ $(ABD)$-ում՝ $KN \parallel BD$, $AN = ND$։`, R`In the same way in $(ABD)$: $KN \parallel BD$, $AN = ND$.`),
        T(R`Միացնում ենք $MN$-ը $(ACD)$-ում։ Հատույթը՝ $KLMN$։`, R`Join $MN$ in $(ACD)$. The section is $KLMN$.`)],
      why: T(R`$KN \parallel LM \parallel BD$, $KN = LM = \frac{BD}{2}$ ⇒ զուգահեռագիծ; բոլոր կողմերը $\frac{a}{2}$ են ⇒ շեղանկյուն; կանոնավոր քառանիստում $AC \perp BD$ ⇒ անկյունը ուղիղ է ⇒ քառակուսի։`, R`$KN \parallel LM \parallel BD$, $KN = LM = \frac{BD}{2}$ ⇒ a parallelogram; all sides are $\frac{a}{2}$ ⇒ a rhombus; in a regular tetrahedron $AC \perp BD$ ⇒ a right angle ⇒ a square.`),
      lenWhy: T(R`$KL=\frac{AC}{2}=\frac{${a}}{2}$ (միջին գիծ)։`, R`$KL=\frac{AC}{2}=\frac{${a}}{2}$ (midline).`),
      finWhy: fin === 'area' ? T(R`$S=KL^2$։`, R`$S=KL^2$.`) : T(R`$P=4 \cdot KL$։`, R`$P=4 \cdot KL$.`) };
  } });
  // 7. Tetrahedron with AC and BD given, plane through midpoints of AB, BC parallel to BD -> parallelogram
  TPL.push({ key: 'tet-par', params: [[8, 10, 'per'], [12, 6, 'per']], make: ([ac, bd, fin]) => {
    const u = [3, 4, Math.sqrt(bd * bd - 25)].map(x => x * (bd >= 6 ? 1 : 1));
    const P = { A: [0, 3, 0], C: [ac, 3, 0], B: [ac / 2 - 1, -1, 0] }; P.D = V.add(P.B, u);
    const S = { K: V.mid(P.A, P.B), L: V.mid(P.B, P.C), M: V.mid(P.C, P.D), N: V.mid(P.A, P.D) };
    return { P, edges: TETE, hidden: TETH, S, plane: M.planeDir(S.K, S.L, V.sub(P.D, P.B)), poly: ['K', 'L', 'M', 'N'], shape: 'par', fin, len: ['K', 'N'], thales: true,
      q: T(R`$DABC$ քառանիստում $AC=${ac}$, $BD=${bd}$։ $K$-ն և $L$-ը $AB$ և $BC$ կողերի միջնակետերն են։ Կառուցեք հատույթը $K$ և $L$ կետերով անցնող և $BD$-ին զուգահեռ հարթությամբ։`,
        R`In tetrahedron $DABC$, $AC=${ac}$, $BD=${bd}$. $K$ and $L$ are the midpoints of $AB$ and $BC$. Build the section by the plane through $K$ and $L$ parallel to $BD$.`),
      steps: [T(R`$K, L \in (ABC)$ ⇒ $KL \parallel AC$ (միջին գիծ)։`, R`$K, L \in (ABC)$ ⇒ $KL \parallel AC$ (midline).`),
        T(R`$BD \parallel \alpha$ ⇒ $(BCD)$-ում $LM \parallel BD$, $M$-ը $CD$-ի միջնակետն է (Թալես)։`, R`$BD \parallel \alpha$ ⇒ in $(BCD)$: $LM \parallel BD$, $M$ is the midpoint of $CD$ (Thales).`),
        T(R`$(ABD)$-ում $KN \parallel BD$, $N$-ը $AD$-ի միջնակետն է։ Միացնում ենք $MN$-ը։ Հատույթը՝ $KLMN$։`, R`In $(ABD)$: $KN \parallel BD$, $N$ is the midpoint of $AD$. Join $MN$. The section is $KLMN$.`)],
      why: T(R`$KN \parallel LM$ ($\parallel BD$) և $KL \parallel NM$ ($\parallel AC$) ⇒ զուգահեռագիծ։`, R`$KN \parallel LM$ ($\parallel BD$) and $KL \parallel NM$ ($\parallel AC$) ⇒ a parallelogram.`),
      lenWhy: T(R`$KN$-ը $\triangle ABD$-ի միջին գիծն է ⇒ $KN=\frac{BD}{2}$։`, R`$KN$ is the midline of $\triangle ABD$ ⇒ $KN=\frac{BD}{2}$.`),
      finWhy: T(R`$P = 2(KL + KN) = AC + BD$։`, R`$P = 2(KL + KN) = AC + BD$.`) };
  } });
  // 8. Box, diagonal section through A, C, C1 -> rectangle AA1C1C
  TPL.push({ key: 'box-diag', params: [[3, 4, 6, 'area'], [6, 8, 5, 'per'], [5, 12, 4, 'area']], make: ([a, b, c, fin]) => {
    const P = box(a, b, c); const S = { A: P.A, C: P.C, C1: P.C1, A1: P.A1 };
    return { P, edges: BOXE, hidden: BOXH, S, plane: M.plane3(P.A, P.C, P.C1), poly: ['A', 'C', 'C1', 'A1'], shape: 'rect', fin, len: ['A', 'C'], thales: false, extra: 'AC A1C1',
      q: T(R`${BOXN} ուղղանկյուն զուգահեռանիստում $AB=${a}$, $AD=${b}$, $AA_1=${c}$։ Կառուցեք հատույթը $A$, $C$, $C_1$ կետերով անցնող հարթությամբ։`, R`In the rectangular parallelepiped ${BOXN}, $AB=${a}$, $AD=${b}$, $AA_1=${c}$. Build the section by the plane through $A$, $C$, $C_1$.`),
      steps: [T(R`$A, C \in (ABC)$ ⇒ $AC$; $C, C_1$ ⇒ $CC_1$։`, R`$A, C \in (ABC)$ ⇒ $AC$; $C, C_1$ ⇒ $CC_1$.`),
        T(R`$AA_1 \parallel CC_1$ ⇒ $A_1$-ը նույն հարթությունում է (երկու զուգահեռ ուղիղ)։`, R`$AA_1 \parallel CC_1$ ⇒ $A_1$ lies in the same plane (two parallel lines).`),
        T(R`$(ABC) \parallel (A_1B_1C_1)$ ⇒ $A_1C_1 \parallel AC$։ Հատույթը՝ $ACC_1A_1$։`, R`$(ABC) \parallel (A_1B_1C_1)$ ⇒ $A_1C_1 \parallel AC$. The section is $ACC_1A_1$.`)],
      why: T(R`$AA_1 \parallel CC_1$, $AA_1 = CC_1$ ⇒ զուգահեռագիծ; $AA_1 \perp AC$ ⇒ ուղղանկյուն։`, R`$AA_1 \parallel CC_1$, $AA_1 = CC_1$ ⇒ a parallelogram; $AA_1 \perp AC$ ⇒ a rectangle.`),
      lenWhy: T(R`$AC=\sqrt{${a}^2+${b}^2}$ (Պյութագորաս)։`, R`$AC=\sqrt{${a}^2+${b}^2}$ (Pythagoras).`),
      finWhy: fin === 'area' ? T(R`$S = AC \cdot AA_1$։`, R`$S = AC \cdot AA_1$.`) : T(R`$P = 2(AC + AA_1)$։`, R`$P = 2(AC + AA_1)$.`) };
  } });
  // 9. Cube, plane through midpoints of AB, BC, CC1 -> regular hexagon
  TPL.push({ key: 'cube-hex', params: [[4, 'per'], [2, 'area']], make: ([a, fin]) => {
    const P = box(a, a, a);
    const S = { M: V.mid(P.A, P.B), N: V.mid(P.B, P.C), K: V.mid(P.C, P.C1), L: V.mid(P.C1, P.D1), E: V.mid(P.D1, P.A1), F: V.mid(P.A1, P.A) };
    return { P, edges: BOXE, hidden: BOXH, S, plane: M.plane3(S.M, S.N, S.K), poly: ['M', 'N', 'K', 'L', 'E', 'F'], shape: 'hex', fin, len: ['M', 'N'], thales: true,
      q: T(R`${BOXN} խորանարդի կողը $${a}$ է։ $M$, $N$, $K$ կետերը $AB$, $BC$, $CC_1$ կողերի միջնակետերն են։ Կառուցեք հատույթը $(MNK)$ հարթությամբ։`, R`Cube ${BOXN} has edge $${a}$. $M$, $N$, $K$ are the midpoints of $AB$, $BC$, $CC_1$. Build the section by the plane $(MNK)$.`),
      steps: [T(R`$MN = \alpha \cap (ABC)$, $NK = \alpha \cap (BB_1C_1)$։`, R`$MN = \alpha \cap (ABC)$, $NK = \alpha \cap (BB_1C_1)$.`),
        T(R`$(ABC) \parallel (A_1B_1C_1)$ ⇒ վերին նիստում հետքը $\parallel MN$; $(BB_1C_1) \parallel (AA_1D_1)$ ⇒ $(AA_1D_1)$-ում հետքը $\parallel NK$; $(AA_1B_1) \parallel (DD_1C_1)$։`, R`$(ABC) \parallel (A_1B_1C_1)$ ⇒ the trace in the top face $\parallel MN$; $(BB_1C_1) \parallel (AA_1D_1)$ ⇒ the trace in $(AA_1D_1)$ $\parallel NK$; $(AA_1B_1) \parallel (DD_1C_1)$.`),
        T(R`Այդ զուգահեռ հետքերը (և Թալեսի թեորեմը) տալիս են $C_1D_1$, $D_1A_1$, $A_1A$ կողերի $L$, $E$, $F$ միջնակետերը։ Հատույթը՝ $MNKLEF$։`, R`These parallel traces (with Thales) give the midpoints $L$, $E$, $F$ of $C_1D_1$, $D_1A_1$, $A_1A$. The section is $MNKLEF$.`)],
      why: T(R`Վեց կողմերը նիստերում միջին գծեր են՝ բոլորը $\frac{a\sqrt2}{2}$ ⇒ (կանոնավոր) վեցանկյուն։`, R`The six sides are midlines in the faces, all equal $\frac{a\sqrt2}{2}$ ⇒ a (regular) hexagon.`),
      lenWhy: T(R`$MN=\frac{AC}{2}=\frac{${a}\sqrt2}{2}$ (միջին գիծ)։`, R`$MN=\frac{AC}{2}=\frac{${a}\sqrt2}{2}$ (midline).`),
      finWhy: fin === 'area' ? T(R`Կանոնավոր վեցանկյուն՝ $S=\frac{3\sqrt3}{2}MN^2$։`, R`A regular hexagon: $S=\frac{3\sqrt3}{2}MN^2$.`) : T(R`$P=6 \cdot MN$։`, R`$P=6 \cdot MN$.`) };
  } });
  // 10. Cube, plane through D1 and midpoints of AB, BC -> pentagon (trace method)
  TPL.push({ key: 'cube-pent', params: [[6, 'per'], [3, 'per']], make: ([a, fin]) => {
    const P = box(a, a, a); const S = { M: V.mid(P.A, P.B), N: V.mid(P.B, P.C), Q: V.at(P.C, P.C1, 1 / 3), D1: P.D1, F: V.at(P.A, P.A1, 1 / 3) };
    return { P, edges: BOXE, hidden: BOXH, S, plane: M.plane3(S.M, S.N, P.D1), poly: ['M', 'N', 'Q', 'D1', 'F'], shape: 'pent', fin, len: ['A', 'F'], thales: true,
      q: T(R`${BOXN} խորանարդի կողը $${a}$ է։ $M$-ը և $N$-ը $AB$ և $BC$ կողերի միջնակետերն են։ Կառուցեք հատույթը $(MND_1)$ հարթությամբ։`, R`Cube ${BOXN} has edge $${a}$. $M$ and $N$ are the midpoints of $AB$ and $BC$. Build the section by the plane $(MND_1)$.`),
      steps: [T(R`$MN = \alpha \cap (ABC)$։ Շարունակում ենք $MN$-ը մինչև $DA$ և $DC$ ուղիղների հետ հատվելը՝ $X$ և $Y$ (հետքերի մեթոդ)։`, R`$MN = \alpha \cap (ABC)$. Extend $MN$ to meet lines $DA$ and $DC$ at $X$ and $Y$ (trace method).`),
        T(R`$X, D_1 \in \alpha \cap (AA_1D_1)$ ⇒ $D_1X$-ը հատում է $AA_1$-ը $F$ կետում։`, R`$X, D_1 \in \alpha \cap (AA_1D_1)$ ⇒ $D_1X$ meets $AA_1$ at $F$.`),
        T(R`$Y, D_1 \in \alpha \cap (CC_1D_1)$ ⇒ $D_1Y$-ը հատում է $CC_1$-ը $Q$ կետում։ Հատույթը՝ $MNQD_1F$։`, R`$Y, D_1 \in \alpha \cap (CC_1D_1)$ ⇒ $D_1Y$ meets $CC_1$ at $Q$. The section is $MNQD_1F$.`)],
      why: T(R`Հարթությունը հատում է խորանարդի 5 նիստ՝ $(ABC)$, $(BB_1C_1)$, $(CC_1D_1)$, $(A_1B_1C_1)$-ը՝ միայն $D_1$-ում, $(AA_1D_1)$, $(AA_1B_1)$ ⇒ 5 կողմ ⇒ հնգանկյուն։`, R`The plane cuts the cube along 5 sides (in faces $(ABC)$, $(BB_1C_1)$, $(CC_1D_1)$, $(AA_1D_1)$, $(AA_1B_1)$; it touches the top only at $D_1$) ⇒ a pentagon.`),
      lenWhy: T(R`$\triangle XAM = \triangle NBM$ ⇒ $XA = BN = \frac{${a}}{2}$, $XD = \frac{3 \cdot ${a}}{2}$։ $AF \parallel DD_1$ ⇒ $\frac{AF}{DD_1}=\frac{XA}{XD}=\frac13$ (Թալես/նմանություն) ⇒ $AF=\frac{${a}}{3}$։`, R`$\triangle XAM = \triangle NBM$ ⇒ $XA = BN = \frac{${a}}{2}$, $XD = \frac{3 \cdot ${a}}{2}$. $AF \parallel DD_1$ ⇒ $\frac{AF}{DD_1}=\frac{XA}{XD}=\frac13$ (Thales / similar triangles) ⇒ $AF=\frac{${a}}{3}$.`),
      finWhy: T(R`$MN=\frac{${a}\sqrt2}{2}$, $MF=NQ=\sqrt{\left(\frac{${a}}{2}\right)^2+\left(\frac{${a}}{3}\right)^2}$, $FD_1=QD_1=\sqrt{${a}^2+\left(\frac{2 \cdot ${a}}{3}\right)^2}$, $P$-ն դրանց գումարն է։`, R`$MN=\frac{${a}\sqrt2}{2}$, $MF=NQ=\sqrt{\left(\frac{${a}}{2}\right)^2+\left(\frac{${a}}{3}\right)^2}$, $FD_1=QD_1=\sqrt{${a}^2+\left(\frac{2 \cdot ${a}}{3}\right)^2}$; $P$ is their sum.`) };
  } });
  // 11. Tetrahedron, plane through M on DA (DM:MA = 1:k) parallel to the base -> similar triangle
  TPL.push({ key: 'tet-par-base', params: [[[9, 12, 15], 2, 'area'], [[6, 6, 6], 1, 'per'], [[12, 16, 20], 3, 'per']], make: ([[ab, bc, ca], k, fin]) => {
    // base ABC with AB, BC, CA; right angle at B when ab^2 + bc^2 = ca^2
    const cosB = (ab * ab + bc * bc - ca * ca) / (2 * ab * bc); const sinB = Math.sqrt(1 - cosB * cosB);
    const dirBA = [-0.6, 0.8, 0], perp = [0.8, 0.6, 0]; // unit vectors in the base plane
    const B = [ab * 0.6, 0, 0]; const A = V.add(B, V.mul(dirBA, ab));
    const C = V.add(B, V.add(V.mul(dirBA, bc * cosB), V.mul(perp, bc * sinB)));
    const P = { A, B, C, D: [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3 - 1, ab * 0.9] };
    const t = 1 / (1 + k); const S = { M: V.at(P.D, P.A, t), N: V.at(P.D, P.B, t), K: V.at(P.D, P.C, t) };
    const r = k === 1 ? '1:1' : `1:${k}`;
    return { P, edges: TETE, hidden: TETH, S, plane: M.plane3(S.M, S.N, S.K), poly: ['M', 'N', 'K'], shape: ab === bc && bc === ca ? 'tri-eq' : 'tri-right', fin, len: ['M', 'N'], thales: true,
      q: T(R`$DABC$ քառանիստում $AB=${ab}$, $BC=${bc}$, $CA=${ca}$։ $M$ կետը $DA$ կողի վրա է, $DM:MA=${r}$։ Կառուցեք հատույթը $M$-ով անցնող և $(ABC)$-ին զուգահեռ հարթությամբ։`,
        R`In tetrahedron $DABC$, $AB=${ab}$, $BC=${bc}$, $CA=${ca}$. Point $M$ is on edge $DA$ with $DM:MA=${r}$. Build the section by the plane through $M$ parallel to $(ABC)$.`),
      steps: [T(R`$\alpha \parallel (ABC)$, $(DAB) \cap (ABC) = AB$ ⇒ $\alpha \cap (DAB) = MN \parallel AB$, $N \in DB$։`, R`$\alpha \parallel (ABC)$, $(DAB) \cap (ABC) = AB$ ⇒ $\alpha \cap (DAB) = MN \parallel AB$, $N \in DB$.`),
        T(R`Նույն կերպ $(DBC)$-ում՝ $NK \parallel BC$, $K \in DC$։`, R`In the same way in $(DBC)$: $NK \parallel BC$, $K \in DC$.`),
        T(R`Միացնում ենք $MK$-ն $(DAC)$-ում ($MK \parallel AC$)։ Հատույթը՝ $\triangle MNK$։`, R`Join $MK$ in $(DAC)$ ($MK \parallel AC$). The section is $\triangle MNK$.`)],
      why: T(R`$MN \parallel AB$, $NK \parallel BC$, $MK \parallel AC$ ⇒ $\triangle MNK \sim \triangle ABC$, $k=\frac{DM}{DA}=\frac{1}{${k + 1}}$` + (ab === bc ? '' : R`; $${ab}^2+${bc}^2=${ca}^2$ ⇒ ուղղանկյուն`) + '։',
        R`$MN \parallel AB$, $NK \parallel BC$, $MK \parallel AC$ ⇒ $\triangle MNK \sim \triangle ABC$ with $k=\frac{DM}{DA}=\frac{1}{${k + 1}}$` + (ab === bc ? '' : R`; $${ab}^2+${bc}^2=${ca}^2$ ⇒ a right triangle`) + '.'),
      lenWhy: T(R`$MN \parallel AB$ ⇒ $\frac{MN}{AB}=\frac{DM}{DA}=\frac{1}{${k + 1}}$ (Թալես/նմանություն) ⇒ $MN=\frac{${ab}}{${k + 1}}$։`, R`$MN \parallel AB$ ⇒ $\frac{MN}{AB}=\frac{DM}{DA}=\frac{1}{${k + 1}}$ (Thales / similar triangles) ⇒ $MN=\frac{${ab}}{${k + 1}}$.`),
      finWhy: fin === 'area' ? T(R`$S_{MNK}=k^2 \cdot S_{ABC}$, $k=\frac{1}{${k + 1}}$։`, R`$S_{MNK}=k^2 \cdot S_{ABC}$ with $k=\frac{1}{${k + 1}}$.`) : T(R`$P_{MNK}=k \cdot P_{ABC}$, $k=\frac{1}{${k + 1}}$։`, R`$P_{MNK}=k \cdot P_{ABC}$ with $k=\frac{1}{${k + 1}}$.`) };
  } });

  /* Turn a template instance into an engine question. */
  const SHAPE_DIST = { 'rect': ['square', 'trap', 'rhombus'], 'trap-iso': ['par', 'rect', 'tri-iso'], 'tri-iso': ['tri-eq', 'tri-right', 'par'], 'tri-eq': ['tri-right', 'tri-iso', 'square'],
    'square': ['rhombus', 'rect', 'trap'], 'par': ['rect', 'trap', 'tri'], 'hex': ['pent', 'par', 'trap'], 'pent': ['hex', 'trap', 'quad'], 'tri-right': ['tri-eq', 'tri-iso', 'rect'] };
  const SECTS = [];
  TPL.forEach(tp => tp.params.forEach((pa, k) => {
    const x = tp.make(pa); const id = `g-sec-${tp.key}-${k}`;
    const poly = x.poly.map(n => x.S[n]);
    const lenV = V.len(V.sub(x.len[0] in x.S ? x.S[x.len[0]] : x.P[x.len[0]], x.len[1] in x.S ? x.S[x.len[1]] : x.P[x.len[1]]));
    const finV = x.fin === 'area' ? M.area(poly) : M.perimeter(poly);
    const all = Object.assign({}, x.P, x.S);
    const lenName = sub(x.len.join(''));
    const name = x.shape;
    const opts = [name].concat(SHAPE_DIST[name] || ['tri', 'par', 'trap']).slice(0, 4);
    SECTS.push({
      id, topic: 28, type: 'sect', section: 'sect', thales: x.thales, tpl: tp.key,
      q: x.q, fig: { P: all, edges: x.edges, hidden: x.hidden, sect: x.poly, extra: x.extra, noLabel: [] },
      geo: { P: x.P, edges: x.edges, S: x.S, plane: x.plane, poly: x.poly, shape: name, len: x.len, fin: x.fin },
      steps: x.steps,
      parts: [
        { k: 'build', pts: SPLIT[0], q: T('(ա) Կառուցեք հատույթը և հիմնավորեք յուրաքանչյուր քայլը (թեորեմով)։', '(a) Build the section and justify each step (with the theorem).') },
        { k: 'shape', pts: SPLIT[1], q: T('(բ) Ի՞նչ պատկեր ստացվեց և ինչու։', '(b) What figure is the section, and why?'), o: opts.map(s => M.SHAPES[s]), keys: opts, a: 0, why: x.why },
        { k: 'len', pts: SPLIT[2], q: T(R`(գ) Գտեք $${lenName}$ հատվածի երկարությունը։`, R`(c) Find the length of $${lenName}$.`), ans: { kind: 'num', v: lenV }, tex: M.nice(lenV), plain: M.plain(lenV), why: x.lenWhy },
        { k: 'fin', pts: SPLIT[3], q: x.fin === 'area' ? T('(դ) Գտեք հատույթի մակերեսը։', '(d) Find the area of the section.') : T('(դ) Գտեք հատույթի պարագիծը։', '(d) Find the perimeter of the section.'), ans: { kind: 'num', v: finV }, tex: M.nice(finV), plain: M.plain(finV), why: x.finWhy }
      ],
      pts: SPLIT.reduce((a, b) => a + b, 0)
    });
  }));

  const TFQ = TF.map(([topic, q, ans, why], k) => ({ id: `g-tf-${k + 1}`, topic, type: 'mc', section: 'tf', q, o: [T('Ճիշտ է', 'True'), T('Սխալ է', 'False')], a: ans ? 0 : 1, why, tf: true, fixed: true }));
  const MCQ = MCF.map(([topic, q, o, a, why], k) => ({ id: `g-mc-${k + 1}`, topic, type: 'mc', section: 'gmc', q, o, a, why })).concat(mcNum().map(x => Object.assign({ type: 'mc', section: 'gmc' }, x)));

  ACP.mathGeo = { TF: TFQ, MC: MCQ, SECTS, SPLIT };
})();
