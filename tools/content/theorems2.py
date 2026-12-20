# Теоремы 22–41 (КТО, диофантовы, v_p, квадратичные вычеты, разное)
from theorems1 import T

T('crt', 'crt', 9,
  ('Китайская теорема об остатках', 'Chinese remainder theorem', 'Қалдықтар туралы қытай теоремасы'),
  (r'Если $n_1, \dots, n_k$ попарно взаимно просты, то система $x \equiv a_i \pmod{n_i}$ имеет решение, единственное по модулю $n_1 n_2 \cdots n_k$.',
   r'If $n_1, \dots, n_k$ are pairwise coprime, the system $x \equiv a_i \pmod{n_i}$ has a solution, unique modulo $n_1 n_2 \cdots n_k$.',
   r'Егер $n_1, \dots, n_k$ қос-қостан өзара жай болса, $x \equiv a_i \pmod{n_i}$ жүйесінің шешімі бар және ол $n_1 n_2 \cdots n_k$ модулі бойынша жалғыз.'),
  (r'Остаток по модулю $N = n_1\cdots n_k$ однозначно задаётся остатками по каждому $n_i$. Это позволяет решать задачу по модулю $N$ отдельно по каждому множителю и строить числа с нужными свойствами (например, $k$ подряд идущих составных чисел).',
   r'A remainder modulo $N = n_1\cdots n_k$ is determined by its remainders modulo each $n_i$. So you can solve a problem mod $N$ factor by factor, and construct numbers with prescribed properties (e.g. $k$ consecutive composite numbers).',
   r'$N = n_1\cdots n_k$ модулі бойынша қалдық әр $n_i$ бойынша қалдықтармен бірмәнді анықталады. Сондықтан есепті әр көбейткіш бойынша бөлек шешуге және қажетті қасиеттері бар сандарды құруға болады (мысалы, қатарынан $k$ құрама сан).'),
  (r'$x \equiv 2 \pmod 3$, $x \equiv 3 \pmod 5$, $x \equiv 2 \pmod 7$ $\Rightarrow$ $x \equiv 23 \pmod{105}$.',
   r'$x \equiv 2 \pmod 3$, $x \equiv 3 \pmod 5$, $x \equiv 2 \pmod 7$ $\Rightarrow$ $x \equiv 23 \pmod{105}$.',
   r'$x \equiv 2 \pmod 3$, $x \equiv 3 \pmod 5$, $x \equiv 2 \pmod 7$ $\Rightarrow$ $x \equiv 23 \pmod{105}$.'))

T('crt-poly', 'crt', 10,
  ('Сравнения по составному модулю', 'Congruences modulo composite numbers', 'Құрама модуль бойынша салыстырулар'),
  (r'Если $n = p_1^{a_1}\cdots p_k^{a_k}$, то $f(x) \equiv 0 \pmod n$ разрешимо $\iff$ разрешимо каждое $f(x) \equiv 0 \pmod{p_i^{a_i}}$; число решений по модулю $n$ равно произведению чисел решений.',
   r'If $n = p_1^{a_1}\cdots p_k^{a_k}$, then $f(x) \equiv 0 \pmod n$ is solvable $\iff$ each $f(x) \equiv 0 \pmod{p_i^{a_i}}$ is; the number of solutions mod $n$ is the product of the numbers of solutions.',
   r'Егер $n = p_1^{a_1}\cdots p_k^{a_k}$ болса, $f(x) \equiv 0 \pmod n$ шешімді $\iff$ әр $f(x) \equiv 0 \pmod{p_i^{a_i}}$ шешімді; $n$ модулі бойынша шешімдер саны шешімдер сандарының көбейтіндісіне тең.'),
  (r'Прямое следствие китайской теоремы: решение по каждому модулю склеивается в решение по $n$. Например, $x^2 \equiv 1 \pmod n$ при нечётном $n$ с $k$ простыми делителями имеет $2^k$ решений.',
   r'A direct corollary of the CRT: solutions modulo each factor glue into a solution modulo $n$. For example, $x^2 \equiv 1 \pmod n$ for odd $n$ with $k$ prime divisors has $2^k$ solutions.',
   r'Қытай теоремасының тікелей салдары: әр модуль бойынша шешімдер $n$ бойынша шешімге желімделеді. Мысалы, $k$ жай бөлгіші бар тақ $n$ үшін $x^2 \equiv 1 \pmod n$ теңдеуінің $2^k$ шешімі бар.'),
  (r'$x^2 \equiv 1 \pmod{15}$: по модулю 3 — $\pm1$, по модулю 5 — $\pm1$, всего 4 решения: $1, 4, 11, 14$.',
   r'$x^2 \equiv 1 \pmod{15}$: mod 3 — $\pm1$, mod 5 — $\pm1$, so 4 solutions: $1, 4, 11, 14$.',
   r'$x^2 \equiv 1 \pmod{15}$: 3 бойынша — $\pm1$, 5 бойынша — $\pm1$, барлығы 4 шешім: $1, 4, 11, 14$.'))

# ---------- Диофантовы ----------
T('lin-dioph', 'dioph', 8,
  ('Линейное диофантово уравнение', 'Linear Diophantine equation', 'Сызықтық диофант теңдеуі'),
  (r'$ax + by = c$ имеет целые решения $\iff$ $d = \gcd(a, b) \mid c$. Если $(x_0, y_0)$ — решение, то все решения: $x = x_0 + \frac{b}{d}t$, $y = y_0 - \frac{a}{d}t$, $t \in \mathbb{Z}$.',
   r'$ax + by = c$ has integer solutions $\iff$ $d = \gcd(a, b) \mid c$. If $(x_0, y_0)$ is a solution, all solutions are $x = x_0 + \frac{b}{d}t$, $y = y_0 - \frac{a}{d}t$, $t \in \mathbb{Z}$.',
   r'$ax + by = c$ теңдеуінің бүтін шешімі бар $\iff$ $d = \gcd(a, b) \mid c$. Егер $(x_0, y_0)$ — шешім болса, барлық шешімдер: $x = x_0 + \frac{b}{d}t$, $y = y_0 - \frac{a}{d}t$, $t \in \mathbb{Z}$.'),
  (r'Существование — из соотношения Безу; общий вид — из леммы Евклида. Для натуральных решений найдите все $t$, при которых обе переменные положительны.',
   r"Existence comes from Bézout's identity; the general form from Euclid's lemma. For positive solutions, find all $t$ making both variables positive.",
   r'Бар болуы Безу қатынасынан, жалпы түрі Евклид леммасынан шығады. Натурал шешімдер үшін екі айнымалы да оң болатын барлық $t$-ны табыңыз.'),
  (r'$3x + 5y = 22$: $x_0 = 4$, $y_0 = 2$; $x = 4 + 5t$, $y = 2 - 3t$. В натуральных числах подходит только $t = 0$: $(4, 2)$.',
   r'$3x + 5y = 22$: $x_0 = 4$, $y_0 = 2$; $x = 4 + 5t$, $y = 2 - 3t$. In positive integers, $t = 0$ is the only option: $(4, 2)$.',
   r'$3x + 5y = 22$: $x_0 = 4$, $y_0 = 2$; $x = 4 + 5t$, $y = 2 - 3t$. Натурал сандарда тек $t = 0$: $(4, 2)$.'))

T('pyth', 'dioph', 9,
  ('Пифагоровы тройки', 'Pythagorean triples', 'Пифагор үштіктері'),
  (r'Все решения $x^2 + y^2 = z^2$ в натуральных числах с $\gcd(x,y,z)=1$ и чётным $y$: $x = m^2 - n^2$, $y = 2mn$, $z = m^2 + n^2$, где $m > n$, $\gcd(m,n)=1$, $m, n$ разной чётности.',
   r'All primitive solutions of $x^2 + y^2 = z^2$ in positive integers with even $y$: $x = m^2 - n^2$, $y = 2mn$, $z = m^2 + n^2$, where $m > n$, $\gcd(m,n)=1$, $m, n$ of opposite parity.',
   r'$\gcd(x,y,z)=1$ және $y$ жұп болатын $x^2 + y^2 = z^2$ теңдеуінің барлық натурал шешімдері: $x = m^2 - n^2$, $y = 2mn$, $z = m^2 + n^2$, мұнда $m > n$, $\gcd(m,n)=1$, $m, n$ жұп-тақтығы әртүрлі.'),
  (r'Запишем $y^2 = (z-x)(z+x)$; множители $\frac{z-x}{2}$ и $\frac{z+x}{2}$ взаимно просты, а их произведение — квадрат, значит каждый — квадрат. Приём «взаимно простые множители квадрата — квадраты» работает во многих задачах.',
   r'Write $y^2 = (z-x)(z+x)$; the factors $\frac{z-x}{2}$ and $\frac{z+x}{2}$ are coprime and their product is a square, so each is a square. The trick "coprime factors of a square are squares" works in many problems.',
   r'$y^2 = (z-x)(z+x)$ деп жазайық; $\frac{z-x}{2}$ және $\frac{z+x}{2}$ көбейткіштері өзара жай, ал көбейтіндісі квадрат, демек әрқайсысы квадрат. «Квадраттың өзара жай көбейткіштері — квадраттар» тәсілі көп есепте жұмыс істейді.'),
  (r'$m = 2, n = 1$: $(3, 4, 5)$; $m = 3, n = 2$: $(5, 12, 13)$; $m = 4, n = 1$: $(15, 8, 17)$.',
   r'$m = 2, n = 1$: $(3, 4, 5)$; $m = 3, n = 2$: $(5, 12, 13)$; $m = 4, n = 1$: $(15, 8, 17)$.',
   r'$m = 2, n = 1$: $(3, 4, 5)$; $m = 3, n = 2$: $(5, 12, 13)$; $m = 4, n = 1$: $(15, 8, 17)$.'))

T('descent', 'dioph', 9,
  ('Метод бесконечного спуска', 'Infinite descent', 'Шексіз түсу әдісі'),
  (r'Если из натурального решения уравнения всегда можно получить меньшее натуральное решение, то натуральных решений нет.',
   r'If from any positive solution of an equation you can always produce a smaller positive solution, then there are no positive solutions.',
   r'Егер теңдеудің кез келген натурал шешімінен әрқашан кішірек натурал шешім алуға болса, натурал шешімдер жоқ.'),
  (r'Натуральные числа не могут убывать бесконечно (принцип наименьшего элемента). Возьмите решение с наименьшим $x$ (или $x+y+z$) и постройте меньшее — противоречие. Классика: $x^2 + y^2 = 3z^2$, $x^4 + y^4 = z^2$.',
   r'Positive integers cannot decrease forever (well-ordering). Take the solution with the smallest $x$ (or $x+y+z$) and build a smaller one — contradiction. Classics: $x^2 + y^2 = 3z^2$, $x^4 + y^4 = z^2$.',
   r'Натурал сандар шексіз кеми алмайды (ең кіші элемент принципі). Ең кіші $x$ (немесе $x+y+z$) бар шешімді алып, кішірек шешім құрыңыз — қайшылық. Классика: $x^2 + y^2 = 3z^2$, $x^4 + y^4 = z^2$.'),
  (r'$x^2 + y^2 = 3z^2$: по модулю 3 квадраты дают 0 или 1, значит $3 \mid x$, $3 \mid y$; тогда $9 \mid 3z^2$, $3 \mid z$, и $(x/3, y/3, z/3)$ — меньшее решение.',
   r'$x^2 + y^2 = 3z^2$: squares are 0 or 1 mod 3, so $3 \mid x$, $3 \mid y$; then $9 \mid 3z^2$, $3 \mid z$, and $(x/3, y/3, z/3)$ is a smaller solution.',
   r'$x^2 + y^2 = 3z^2$: 3 модулі бойынша квадраттар 0 не 1, демек $3 \mid x$, $3 \mid y$; онда $9 \mid 3z^2$, $3 \mid z$, ал $(x/3, y/3, z/3)$ — кішірек шешім.'))

T('pell', 'dioph', 11,
  ('Уравнение Пелля', "Pell's equation", 'Пелль теңдеуі'),
  (r'Если $d > 0$ не квадрат, то $x^2 - dy^2 = 1$ имеет бесконечно много натуральных решений; все они получаются из наименьшего $(x_1, y_1)$: $x_n + y_n\sqrt d = (x_1 + y_1\sqrt d)^n$.',
   r'If $d > 0$ is not a square, $x^2 - dy^2 = 1$ has infinitely many positive solutions; all come from the smallest one $(x_1, y_1)$: $x_n + y_n\sqrt d = (x_1 + y_1\sqrt d)^n$.',
   r'Егер $d > 0$ квадрат болмаса, $x^2 - dy^2 = 1$ теңдеуінің шексіз көп натурал шешімі бар; бәрі ең кішісінен $(x_1, y_1)$ алынады: $x_n + y_n\sqrt d = (x_1 + y_1\sqrt d)^n$.'),
  (r'Произведение двух чисел вида $x + y\sqrt d$ с «нормой» $x^2 - dy^2 = 1$ снова имеет норму 1. На олимпиадах чаще нужно знать, что решений бесконечно много, и уметь получать следующее решение из предыдущего.',
   r'The product of two numbers $x + y\sqrt d$ with "norm" $x^2 - dy^2 = 1$ again has norm 1. In olympiads you mostly need that there are infinitely many solutions and how to get the next one from the previous.',
   r'«Нормасы» $x^2 - dy^2 = 1$ болатын $x + y\sqrt d$ түріндегі екі санның көбейтіндісінің де нормасы 1. Олимпиадада көбіне шешімдердің шексіз көп екенін және келесі шешімді алдыңғысынан алуды білу керек.'),
  (r'$x^2 - 2y^2 = 1$: $(3, 2)$, затем $(3 + 2\sqrt2)^2 = 17 + 12\sqrt2$, т.е. $(17, 12)$, далее $(99, 70)$.',
   r'$x^2 - 2y^2 = 1$: $(3, 2)$, then $(3 + 2\sqrt2)^2 = 17 + 12\sqrt2$, i.e. $(17, 12)$, then $(99, 70)$.',
   r'$x^2 - 2y^2 = 1$: $(3, 2)$, сосын $(3 + 2\sqrt2)^2 = 17 + 12\sqrt2$, яғни $(17, 12)$, әрі қарай $(99, 70)$.'))

T('factor-trick', 'dioph', 8,
  ('Разложение на множители в уравнениях', 'Factoring in equations', 'Теңдеулерде көбейткіштерге жіктеу'),
  (r'Если уравнение приводится к виду $A \cdot B = N$ с целыми $A, B$ и известным $N \neq 0$, то $A$ — делитель $N$, и остаётся перебрать конечное число случаев.',
   r'If an equation can be written as $A \cdot B = N$ with integer $A, B$ and a known $N \neq 0$, then $A$ is a divisor of $N$, leaving finitely many cases.',
   r'Егер теңдеуді бүтін $A, B$ және белгілі $N \neq 0$ үшін $A \cdot B = N$ түріне келтіруге болса, $A$ — $N$-нің бөлгіші, сонда шекті жағдайларды сұрыптау қалады.'),
  (r'Типичные приёмы: $xy + ax + by = c \Rightarrow (x + b)(y + a) = c + ab$; разность квадратов $x^2 - y^2 = (x-y)(x+y)$. Не забывайте про отрицательные делители.',
   r'Typical tricks: $xy + ax + by = c \Rightarrow (x + b)(y + a) = c + ab$; difference of squares $x^2 - y^2 = (x-y)(x+y)$. Don\'t forget negative divisors.',
   r'Типтік тәсілдер: $xy + ax + by = c \Rightarrow (x + b)(y + a) = c + ab$; квадраттар айырымы $x^2 - y^2 = (x-y)(x+y)$. Теріс бөлгіштерді ұмытпаңыз.'),
  (r'$xy = 2x + 3y$: $(x - 3)(y - 2) = 6$, натуральные решения $(4, 8), (5, 5), (6, 4), (9, 3)$.',
   r'$xy = 2x + 3y$: $(x - 3)(y - 2) = 6$, positive solutions $(4, 8), (5, 5), (6, 4), (9, 3)$.',
   r'$xy = 2x + 3y$: $(x - 3)(y - 2) = 6$, натурал шешімдер $(4, 8), (5, 5), (6, 4), (9, 3)$.'))

# ---------- v_p ----------
T('vp', 'val', 9,
  ('Показатель степени простого $v_p$', 'p-adic valuation $v_p$', '$v_p$ жай сан дәрежесінің көрсеткіші'),
  (r'$v_p(n)$ — наибольшее $k$, при котором $p^k \mid n$. Свойства: $v_p(ab) = v_p(a) + v_p(b)$, $v_p(a + b) \ge \min(v_p(a), v_p(b))$, причём равенство, если $v_p(a) \neq v_p(b)$.',
   r'$v_p(n)$ is the largest $k$ with $p^k \mid n$. Properties: $v_p(ab) = v_p(a) + v_p(b)$, $v_p(a + b) \ge \min(v_p(a), v_p(b))$, with equality if $v_p(a) \neq v_p(b)$.',
   r'$v_p(n)$ — $p^k \mid n$ болатын ең үлкен $k$. Қасиеттері: $v_p(ab) = v_p(a) + v_p(b)$, $v_p(a + b) \ge \min(v_p(a), v_p(b))$, ал $v_p(a) \neq v_p(b)$ болса — теңдік.'),
  (r'Удобный язык для делимости: $a \mid b \iff v_p(a) \le v_p(b)$ для всех $p$. Последнее свойство часто доказывает, что сумма не может быть нулём или степенью: у слагаемого с наименьшим $v_p$ «некому сократиться».',
   r'A convenient language for divisibility: $a \mid b \iff v_p(a) \le v_p(b)$ for all $p$. The last property often shows a sum cannot vanish or be a power: the term with the smallest $v_p$ has "nobody to cancel with".',
   r'Бөлінгіштік үшін ыңғайлы тіл: барлық $p$ үшін $a \mid b \iff v_p(a) \le v_p(b)$. Соңғы қасиет қосындының нөл не дәреже бола алмайтынын жиі дәлелдейді: ең кіші $v_p$ бар қосылғышты «қысқартатын ешкім жоқ».'),
  (r'$1 + \frac12 + \dots + \frac1n$ при $n \ge 2$ не целое: среди знаменателей ровно один имеет наибольшее $v_2$.',
   r'$1 + \frac12 + \dots + \frac1n$ is not an integer for $n \ge 2$: exactly one denominator has the largest $v_2$.',
   r'$n \ge 2$ кезде $1 + \frac12 + \dots + \frac1n$ бүтін емес: бөлімдердің дәл біреуінде ең үлкен $v_2$ бар.'))

T('legendre', 'val', 9,
  ('Формула Лежандра', "Legendre's formula", 'Лежандр формуласы'),
  (r'$v_p(n!) = \left\lfloor \frac{n}{p} \right\rfloor + \left\lfloor \frac{n}{p^2} \right\rfloor + \left\lfloor \frac{n}{p^3} \right\rfloor + \dots = \dfrac{n - s_p(n)}{p - 1}$, где $s_p(n)$ — сумма цифр $n$ в системе с основанием $p$.',
   r'$v_p(n!) = \left\lfloor \frac{n}{p} \right\rfloor + \left\lfloor \frac{n}{p^2} \right\rfloor + \left\lfloor \frac{n}{p^3} \right\rfloor + \dots = \dfrac{n - s_p(n)}{p - 1}$, where $s_p(n)$ is the digit sum of $n$ in base $p$.',
   r'$v_p(n!) = \left\lfloor \frac{n}{p} \right\rfloor + \left\lfloor \frac{n}{p^2} \right\rfloor + \left\lfloor \frac{n}{p^3} \right\rfloor + \dots = \dfrac{n - s_p(n)}{p - 1}$, мұнда $s_p(n)$ — $n$-нің $p$ негізді жүйедегі цифрлар қосындысы.'),
  (r'Среди $1, \dots, n$ ровно $\lfloor n/p \rfloor$ кратны $p$, из них $\lfloor n/p^2 \rfloor$ кратны $p^2$ и т.д. — каждое число посчитано столько раз, сколько $p$ в нём есть. Классика: число нулей на конце $n!$ равно $v_5(n!)$.',
   r'Among $1, \dots, n$ exactly $\lfloor n/p \rfloor$ are multiples of $p$, of these $\lfloor n/p^2 \rfloor$ are multiples of $p^2$, etc. — each number is counted as many times as $p$ divides it. Classic: the number of trailing zeros of $n!$ is $v_5(n!)$.',
   r'$1, \dots, n$ ішінде дәл $\lfloor n/p \rfloor$ сан $p$-ға еселі, олардың $\lfloor n/p^2 \rfloor$-і $p^2$-қа еселі т.с.с. — әр сан өзіндегі $p$ саны қанша болса, сонша рет саналады. Классика: $n!$ соңындағы нөлдер саны $v_5(n!)$-ге тең.'),
  (r'$v_5(100!) = 20 + 4 = 24$ — число $100!$ оканчивается на 24 нуля.',
   r'$v_5(100!) = 20 + 4 = 24$ — so $100!$ ends with 24 zeros.',
   r'$v_5(100!) = 20 + 4 = 24$ — $100!$ саны 24 нөлмен аяқталады.'))

T('lte', 'val', 10,
  ('Лемма об увеличении показателя (LTE)', 'Lifting the exponent lemma (LTE)', 'Көрсеткішті көтеру леммасы (LTE)'),
  (r'Для нечётного простого $p$, $p \mid a - b$, $p \nmid ab$: $v_p(a^n - b^n) = v_p(a - b) + v_p(n)$. Для $p = 2$, нечётных $a, b$ и чётного $n$: $v_2(a^n - b^n) = v_2(a - b) + v_2(a + b) + v_2(n) - 1$.',
   r'For an odd prime $p$ with $p \mid a - b$, $p \nmid ab$: $v_p(a^n - b^n) = v_p(a - b) + v_p(n)$. For $p = 2$, odd $a, b$ and even $n$: $v_2(a^n - b^n) = v_2(a - b) + v_2(a + b) + v_2(n) - 1$.',
   r'Тақ жай $p$ үшін, $p \mid a - b$, $p \nmid ab$: $v_p(a^n - b^n) = v_p(a - b) + v_p(n)$. $p = 2$, тақ $a, b$ және жұп $n$ үшін: $v_2(a^n - b^n) = v_2(a - b) + v_2(a + b) + v_2(n) - 1$.'),
  (r'Аналогично для суммы: при нечётном $n$ и $p \mid a + b$ имеем $v_p(a^n + b^n) = v_p(a + b) + v_p(n)$. LTE быстро решает задачи вида «найдите наибольшую степень $p$, делящую $a^n \pm b^n$» и уравнения $a^x - b^y = c$.',
   r'Similarly for sums: for odd $n$ and $p \mid a + b$, $v_p(a^n + b^n) = v_p(a + b) + v_p(n)$. LTE quickly solves "find the largest power of $p$ dividing $a^n \pm b^n$" and equations $a^x - b^y = c$.',
   r'Қосынды үшін де солай: тақ $n$ және $p \mid a + b$ кезде $v_p(a^n + b^n) = v_p(a + b) + v_p(n)$. LTE «$a^n \pm b^n$-ді бөлетін $p$-ның ең үлкен дәрежесін табыңыз» есептерін және $a^x - b^y = c$ теңдеулерін тез шешеді.'),
  (r'$v_3(2^{18} - 1) = v_3(4^9 - 1) = v_3(4 - 1) + v_3(9) = 1 + 2 = 3$.',
   r'$v_3(2^{18} - 1) = v_3(4^9 - 1) = v_3(4 - 1) + v_3(9) = 1 + 2 = 3$.',
   r'$v_3(2^{18} - 1) = v_3(4^9 - 1) = v_3(4 - 1) + v_3(9) = 1 + 2 = 3$.'))

T('kummer', 'val', 11,
  ('Биномиальные коэффициенты: теорема Куммера', "Binomial coefficients: Kummer's theorem", 'Биномдық коэффициенттер: Куммер теоремасы'),
  (r'$v_p\binom{m+n}{m}$ равно числу переносов при сложении $m$ и $n$ в системе счисления с основанием $p$.',
   r'$v_p\binom{m+n}{m}$ equals the number of carries when adding $m$ and $n$ in base $p$.',
   r'$v_p\binom{m+n}{m}$ саны $p$ негізді жүйеде $m$ мен $n$-ді қосқандағы ауыстырулар (тасымалдар) санына тең.'),
  (r'Следует из формулы Лежандра в виде $\frac{n - s_p(n)}{p-1}$: каждый перенос уменьшает сумму цифр на $p - 1$. Следствие: $\binom{2n}{n}$ нечётно только при $n = 0$; $p \mid \binom{p}{k}$ при $0 < k < p$.',
   r"Follows from Legendre's formula in the form $\frac{n - s_p(n)}{p-1}$: every carry decreases the digit sum by $p - 1$. Corollary: $\binom{2n}{n}$ is odd only for $n = 0$; $p \mid \binom{p}{k}$ for $0 < k < p$.",
   r'Лежандр формуласының $\frac{n - s_p(n)}{p-1}$ түрінен шығады: әр тасымал цифрлар қосындысын $p - 1$-ге азайтады. Салдар: $\binom{2n}{n}$ тек $n = 0$ кезде тақ; $0 < k < p$ үшін $p \mid \binom{p}{k}$.'),
  (r'$\binom{10}{3} = 120$: в двоичной $3 = 11_2$, $7 = 111_2$, при сложении три переноса, и $v_2(120) = 3$.',
   r'$\binom{10}{3} = 120$: in binary $3 = 11_2$, $7 = 111_2$, adding gives three carries, and $v_2(120) = 3$.',
   r'$\binom{10}{3} = 120$: екілікте $3 = 11_2$, $7 = 111_2$, қосқанда үш тасымал, ал $v_2(120) = 3$.'))

# ---------- Квадратичные вычеты ----------
T('legendre-sym', 'qr', 10,
  ('Квадратичные вычеты и символ Лежандра', 'Quadratic residues and the Legendre symbol', 'Квадраттық шегерімдер және Лежандр символы'),
  (r'$a$ — квадратичный вычет по модулю простого $p$, если $x^2 \equiv a \pmod p$ разрешимо. Символ $\left(\frac{a}{p}\right) = 1$ для вычетов, $-1$ для невычетов, $0$ при $p \mid a$. Среди $1, \dots, p-1$ ровно $\frac{p-1}{2}$ вычетов; $\left(\frac{ab}{p}\right) = \left(\frac{a}{p}\right)\left(\frac{b}{p}\right)$.',
   r'$a$ is a quadratic residue mod a prime $p$ if $x^2 \equiv a \pmod p$ is solvable. The symbol $\left(\frac{a}{p}\right)$ is $1$ for residues, $-1$ for non-residues, $0$ if $p \mid a$. Exactly $\frac{p-1}{2}$ of $1, \dots, p-1$ are residues; $\left(\frac{ab}{p}\right) = \left(\frac{a}{p}\right)\left(\frac{b}{p}\right)$.',
   r'Егер $x^2 \equiv a \pmod p$ шешімді болса, $a$ — жай $p$ модулі бойынша квадраттық шегерім. $\left(\frac{a}{p}\right)$ символы шегерімдер үшін $1$, шегерім еместер үшін $-1$, $p \mid a$ кезде $0$. $1, \dots, p-1$ ішінде дәл $\frac{p-1}{2}$ шегерім; $\left(\frac{ab}{p}\right) = \left(\frac{a}{p}\right)\left(\frac{b}{p}\right)$.'),
  (r'Квадраты $x$ и $-x$ совпадают, поэтому различных ненулевых квадратов ровно половина. Произведение двух невычетов — вычет, вычета и невычета — невычет.',
   r'$x$ and $-x$ have the same square, so exactly half of the nonzero remainders are squares. The product of two non-residues is a residue; a residue times a non-residue is a non-residue.',
   r'$x$ пен $-x$ квадраттары бірдей, сондықтан нөлдік емес қалдықтардың дәл жартысы квадрат. Екі шегерім еместің көбейтіндісі — шегерім, шегерім мен шегерім еместікі — шегерім емес.'),
  (r'По модулю 7 квадраты: $1, 4, 2$ — вычеты; $3, 5, 6$ — невычеты.',
   r'Mod 7 the squares are $1, 4, 2$ — residues; $3, 5, 6$ are non-residues.',
   r'7 модулі бойынша квадраттар: $1, 4, 2$ — шегерімдер; $3, 5, 6$ — шегерім емес.'))

T('euler-crit', 'qr', 10,
  ('Критерий Эйлера', "Euler's criterion", 'Эйлер критерийі'),
  (r'Для нечётного простого $p$ и $p \nmid a$: $\left(\frac{a}{p}\right) \equiv a^{\frac{p-1}{2}} \pmod p$.',
   r'For an odd prime $p$ and $p \nmid a$: $\left(\frac{a}{p}\right) \equiv a^{\frac{p-1}{2}} \pmod p$.',
   r'Тақ жай $p$ және $p \nmid a$ үшін: $\left(\frac{a}{p}\right) \equiv a^{\frac{p-1}{2}} \pmod p$.'),
  (r'По Ферма $\left(a^{\frac{p-1}{2}}\right)^2 \equiv 1$, значит $a^{\frac{p-1}{2}} \equiv \pm1$. Для вычета $a = x^2$ получаем $x^{p-1} \equiv 1$; невычетов столько же, сколько корней у $y^{\frac{p-1}{2}} \equiv -1$.',
   r'By Fermat, $\left(a^{\frac{p-1}{2}}\right)^2 \equiv 1$, so $a^{\frac{p-1}{2}} \equiv \pm1$. For a residue $a = x^2$ we get $x^{p-1} \equiv 1$; the non-residues are exactly the roots of $y^{\frac{p-1}{2}} \equiv -1$.',
   r'Ферма бойынша $\left(a^{\frac{p-1}{2}}\right)^2 \equiv 1$, демек $a^{\frac{p-1}{2}} \equiv \pm1$. Шегерім $a = x^2$ үшін $x^{p-1} \equiv 1$ шығады; шегерім еместер — дәл $y^{\frac{p-1}{2}} \equiv -1$ түбірлері.'),
  (r'$\left(\frac{2}{7}\right)$: $2^3 = 8 \equiv 1 \pmod 7$, значит 2 — вычет ($3^2 = 9 \equiv 2$).',
   r'$\left(\frac{2}{7}\right)$: $2^3 = 8 \equiv 1 \pmod 7$, so 2 is a residue ($3^2 = 9 \equiv 2$).',
   r'$\left(\frac{2}{7}\right)$: $2^3 = 8 \equiv 1 \pmod 7$, демек 2 — шегерім ($3^2 = 9 \equiv 2$).'))

T('minus-one', 'qr', 10,
  ('Когда −1 — квадрат по модулю p', 'When −1 is a square mod p', '−1 қашан p модулі бойынша квадрат'),
  (r'Для нечётного простого $p$: $x^2 \equiv -1 \pmod p$ разрешимо $\iff$ $p \equiv 1 \pmod 4$. Также $\left(\frac{2}{p}\right) = 1 \iff p \equiv \pm1 \pmod 8$.',
   r'For an odd prime $p$: $x^2 \equiv -1 \pmod p$ is solvable $\iff$ $p \equiv 1 \pmod 4$. Also $\left(\frac{2}{p}\right) = 1 \iff p \equiv \pm1 \pmod 8$.',
   r'Тақ жай $p$ үшін: $x^2 \equiv -1 \pmod p$ шешімді $\iff$ $p \equiv 1 \pmod 4$. Сондай-ақ $\left(\frac{2}{p}\right) = 1 \iff p \equiv \pm1 \pmod 8$.'),
  (r'Из критерия Эйлера: $(-1)^{\frac{p-1}{2}} = 1 \iff \frac{p-1}{2}$ чётно. Очень частое применение: если $p \mid x^2 + 1$, то $p = 2$ или $p \equiv 1 \pmod 4$; если $p \mid x^2 + y^2$ и $p \equiv 3 \pmod 4$, то $p \mid x$ и $p \mid y$.',
   r"From Euler's criterion: $(-1)^{\frac{p-1}{2}} = 1 \iff \frac{p-1}{2}$ is even. A very common use: if $p \mid x^2 + 1$, then $p = 2$ or $p \equiv 1 \pmod 4$; if $p \mid x^2 + y^2$ and $p \equiv 3 \pmod 4$, then $p \mid x$ and $p \mid y$.",
   r'Эйлер критерийінен: $(-1)^{\frac{p-1}{2}} = 1 \iff \frac{p-1}{2}$ жұп. Жиі қолданылады: егер $p \mid x^2 + 1$ болса, $p = 2$ не $p \equiv 1 \pmod 4$; егер $p \mid x^2 + y^2$ және $p \equiv 3 \pmod 4$ болса, $p \mid x$ және $p \mid y$.'),
  (r'$x^2 + 1$ никогда не делится на 3, 7, 11, 19, …; $5 \mid 2^2 + 1$, $13 \mid 5^2 + 1$.',
   r'$x^2 + 1$ is never divisible by 3, 7, 11, 19, …; $5 \mid 2^2 + 1$, $13 \mid 5^2 + 1$.',
   r'$x^2 + 1$ ешқашан 3, 7, 11, 19, … сандарына бөлінбейді; $5 \mid 2^2 + 1$, $13 \mid 5^2 + 1$.'))

T('qrl', 'qr', 11,
  ('Квадратичный закон взаимности', 'Quadratic reciprocity', 'Квадраттық өзара тәуелділік заңы'),
  (r'Для различных нечётных простых $p, q$: $\left(\frac{p}{q}\right)\left(\frac{q}{p}\right) = (-1)^{\frac{p-1}{2}\cdot\frac{q-1}{2}}$.',
   r'For distinct odd primes $p, q$: $\left(\frac{p}{q}\right)\left(\frac{q}{p}\right) = (-1)^{\frac{p-1}{2}\cdot\frac{q-1}{2}}$.',
   r'Әртүрлі тақ жай $p, q$ үшін: $\left(\frac{p}{q}\right)\left(\frac{q}{p}\right) = (-1)^{\frac{p-1}{2}\cdot\frac{q-1}{2}}$.'),
  (r'Иначе: символы $\left(\frac{p}{q}\right)$ и $\left(\frac{q}{p}\right)$ равны, кроме случая $p \equiv q \equiv 3 \pmod 4$, когда они противоположны. Вместе с правилами для $-1$ и $2$ позволяет быстро вычислить любой символ Лежандра.',
   r'In other words, $\left(\frac{p}{q}\right)$ and $\left(\frac{q}{p}\right)$ are equal unless $p \equiv q \equiv 3 \pmod 4$, when they are opposite. Together with the rules for $-1$ and $2$ it computes any Legendre symbol quickly.',
   r'Басқаша айтқанда, $\left(\frac{p}{q}\right)$ мен $\left(\frac{q}{p}\right)$ тең, тек $p \equiv q \equiv 3 \pmod 4$ болғанда қарама-қарсы. $-1$ және $2$ ережелерімен бірге кез келген Лежандр символын тез есептейді.'),
  (r'$\left(\frac{3}{11}\right) = -\left(\frac{11}{3}\right) = -\left(\frac{2}{3}\right) = 1$; действительно, $5^2 = 25 \equiv 3 \pmod{11}$.',
   r'$\left(\frac{3}{11}\right) = -\left(\frac{11}{3}\right) = -\left(\frac{2}{3}\right) = 1$; indeed $5^2 = 25 \equiv 3 \pmod{11}$.',
   r'$\left(\frac{3}{11}\right) = -\left(\frac{11}{3}\right) = -\left(\frac{2}{3}\right) = 1$; шынында, $5^2 = 25 \equiv 3 \pmod{11}$.'))

T('two-squares', 'qr', 10,
  ('Суммы двух квадратов', 'Sums of two squares', 'Екі квадраттың қосындысы'),
  (r'Простое $p$ представимо в виде $x^2 + y^2$ $\iff$ $p = 2$ или $p \equiv 1 \pmod 4$. Натуральное $n$ — сумма двух квадратов $\iff$ каждое простое $q \equiv 3 \pmod 4$ входит в $n$ в чётной степени.',
   r'A prime $p$ is $x^2 + y^2$ $\iff$ $p = 2$ or $p \equiv 1 \pmod 4$. A positive integer $n$ is a sum of two squares $\iff$ every prime $q \equiv 3 \pmod 4$ divides $n$ to an even power.',
   r'Жай $p$ саны $x^2 + y^2$ түрінде $\iff$ $p = 2$ не $p \equiv 1 \pmod 4$. Натурал $n$ — екі квадраттың қосындысы $\iff$ $q \equiv 3 \pmod 4$ болатын әр жай сан $n$-ге жұп дәрежемен кіреді.'),
  (r'Произведение сумм двух квадратов — снова сумма двух квадратов: $(a^2+b^2)(c^2+d^2) = (ac-bd)^2 + (ad+bc)^2$. Необходимость условия следует из того, что $q \equiv 3 \pmod 4$, делящее $x^2+y^2$, делит и $x$, и $y$.',
   r'A product of sums of two squares is again such a sum: $(a^2+b^2)(c^2+d^2) = (ac-bd)^2 + (ad+bc)^2$. Necessity follows since $q \equiv 3 \pmod 4$ dividing $x^2+y^2$ divides both $x$ and $y$.',
   r'Екі квадрат қосындыларының көбейтіндісі қайтадан осындай қосынды: $(a^2+b^2)(c^2+d^2) = (ac-bd)^2 + (ad+bc)^2$. Шарттың қажеттілігі $x^2+y^2$-ты бөлетін $q \equiv 3 \pmod 4$ санының $x$ пен $y$-ті де бөлетінінен шығады.'),
  (r'$13 = 2^2 + 3^2$, $65 = 5 \cdot 13 = 1^2 + 8^2 = 4^2 + 7^2$, а $21 = 3 \cdot 7$ — не сумма двух квадратов.',
   r'$13 = 2^2 + 3^2$, $65 = 5 \cdot 13 = 1^2 + 8^2 = 4^2 + 7^2$, while $21 = 3 \cdot 7$ is not a sum of two squares.',
   r'$13 = 2^2 + 3^2$, $65 = 5 \cdot 13 = 1^2 + 8^2 = 4^2 + 7^2$, ал $21 = 3 \cdot 7$ — екі квадраттың қосындысы емес.'))

# ---------- Разное ----------
T('floor', 'misc', 9,
  ('Целая часть', 'Floor function', 'Бүтін бөлік'),
  (r'$\lfloor x \rfloor$ — наибольшее целое $\le x$; $x - 1 < \lfloor x \rfloor \le x$. Количество чисел от 1 до $n$, кратных $d$, равно $\lfloor n/d \rfloor$. Тождество Эрмита: $\sum_{k=0}^{n-1}\left\lfloor x + \frac{k}{n} \right\rfloor = \lfloor nx \rfloor$.',
   r'$\lfloor x \rfloor$ is the largest integer $\le x$; $x - 1 < \lfloor x \rfloor \le x$. The number of multiples of $d$ among $1, \dots, n$ is $\lfloor n/d \rfloor$. Hermite\'s identity: $\sum_{k=0}^{n-1}\left\lfloor x + \frac{k}{n} \right\rfloor = \lfloor nx \rfloor$.',
   r'$\lfloor x \rfloor$ — $x$-тен аспайтын ең үлкен бүтін сан; $x - 1 < \lfloor x \rfloor \le x$. 1-ден $n$-ге дейінгі $d$-ға еселі сандар саны $\lfloor n/d \rfloor$. Эрмит тепе-теңдігі: $\sum_{k=0}^{n-1}\left\lfloor x + \frac{k}{n} \right\rfloor = \lfloor nx \rfloor$.'),
  (r'Уравнения с целой частью решаются заменой $\lfloor x \rfloor = k$, $x = k + t$, $0 \le t < 1$. Полезно: $\lfloor \lfloor x \rfloor / n \rfloor = \lfloor x / n \rfloor$ и $\lfloor x \rfloor + \lfloor y \rfloor \le \lfloor x + y \rfloor$.',
   r'Equations with the floor are solved by setting $\lfloor x \rfloor = k$, $x = k + t$, $0 \le t < 1$. Useful: $\lfloor \lfloor x \rfloor / n \rfloor = \lfloor x / n \rfloor$ and $\lfloor x \rfloor + \lfloor y \rfloor \le \lfloor x + y \rfloor$.',
   r'Бүтін бөлігі бар теңдеулер $\lfloor x \rfloor = k$, $x = k + t$, $0 \le t < 1$ алмастыруымен шешіледі. Пайдалы: $\lfloor \lfloor x \rfloor / n \rfloor = \lfloor x / n \rfloor$ және $\lfloor x \rfloor + \lfloor y \rfloor \le \lfloor x + y \rfloor$.'),
  (r'Сколько чисел от 1 до 1000 делятся на 3 или 5? $333 + 200 - 66 = 467$.',
   r'How many of $1, \dots, 1000$ are divisible by 3 or 5? $333 + 200 - 66 = 467$.',
   r'1-ден 1000-ға дейін 3-ке не 5-ке бөлінетін сандар саны? $333 + 200 - 66 = 467$.'))

T('digits', 'misc', 7,
  ('Десятичная запись числа', 'Decimal representation', 'Санның ондық жазылуы'),
  (r'$\overline{a_k a_{k-1} \dots a_0} = a_k 10^k + \dots + a_1 \cdot 10 + a_0$, где $0 \le a_i \le 9$, $a_k \neq 0$. Число $k$-значное $\iff$ $10^{k-1} \le n < 10^k$.',
   r'$\overline{a_k a_{k-1} \dots a_0} = a_k 10^k + \dots + a_1 \cdot 10 + a_0$, where $0 \le a_i \le 9$, $a_k \neq 0$. A number has $k$ digits $\iff$ $10^{k-1} \le n < 10^k$.',
   r'$\overline{a_k a_{k-1} \dots a_0} = a_k 10^k + \dots + a_1 \cdot 10 + a_0$, мұнда $0 \le a_i \le 9$, $a_k \neq 0$. Сан $k$ таңбалы $\iff$ $10^{k-1} \le n < 10^k$.'),
  (r'Задачи «про цифры» переводятся в алгебру записью числа через разряды. Последняя цифра — остаток по модулю 10, последние две — по модулю 100; число и сумма его цифр сравнимы по модулю 9.',
   r'Problems "about digits" become algebra by writing the number through its places. The last digit is the remainder mod 10, the last two — mod 100; a number and its digit sum are congruent mod 9.',
   r'«Цифрлар туралы» есептер санды разрядтар арқылы жазу арқылы алгебраға айналады. Соңғы цифр — 10 бойынша қалдық, соңғы екеуі — 100 бойынша; сан мен оның цифрлар қосындысы 9 модулі бойынша салыстырымды.'),
  (r'$\overline{ab} + \overline{ba} = 11(a + b)$, поэтому сумма двузначного числа и «перевёрнутого» всегда делится на 11.',
   r'$\overline{ab} + \overline{ba} = 11(a + b)$, so a two-digit number plus its reverse is always divisible by 11.',
   r'$\overline{ab} + \overline{ba} = 11(a + b)$, сондықтан екі таңбалы сан мен оның «аударылғанының» қосындысы әрқашан 11-ге бөлінеді.'))

T('bertrand', 'misc', 11,
  ('Постулат Бертрана', "Bertrand's postulate", 'Бертран постулаты'),
  (r'Для любого $n \ge 1$ между $n$ и $2n$ (включительно $2n$) есть простое число.',
   r'For every $n \ge 1$ there is a prime $p$ with $n < p \le 2n$.',
   r'Кез келген $n \ge 1$ үшін $n < p \le 2n$ болатын жай $p$ саны бар.'),
  (r'Обычно используется без доказательства как известный факт. Следствие: в разложении $n!$ при $n \ge 2$ есть простое, входящее ровно в первой степени, поэтому $n!$ не является точным квадратом.',
   r'Usually used as a known fact without proof. Corollary: for $n \ge 2$, some prime divides $n!$ exactly once, so $n!$ is never a perfect square.',
   r'Әдетте дәлелдеусіз белгілі факт ретінде қолданылады. Салдар: $n \ge 2$ кезде $n!$ жіктеуінде дәл бірінші дәрежемен кіретін жай сан бар, сондықтан $n!$ толық квадрат емес.'),
  (r'Между 10 и 20 есть простые 11, 13, 17, 19; между 50 и 100 — 53, 59, …, 97.',
   r'Between 10 and 20 there are primes 11, 13, 17, 19; between 50 and 100 — 53, 59, …, 97.',
   r'10 мен 20 арасында 11, 13, 17, 19 жай сандары бар; 50 мен 100 арасында — 53, 59, …, 97.'))

T('zsigmondy', 'misc', 11,
  ('Теорема Жигмонди', "Zsigmondy's theorem", 'Жигмонди теоремасы'),
  (r'Для взаимно простых $a > b \ge 1$ и $n \ge 2$ у числа $a^n - b^n$ есть простой делитель, не делящий $a^k - b^k$ ни при каком $k < n$. Исключения: $2^6 - 1$, а также $n = 2$, когда $a + b$ — степень двойки.',
   r'For coprime $a > b \ge 1$ and $n \ge 2$, the number $a^n - b^n$ has a prime divisor not dividing $a^k - b^k$ for any $k < n$. Exceptions: $2^6 - 1$, and $n = 2$ with $a + b$ a power of two.',
   r'Өзара жай $a > b \ge 1$ және $n \ge 2$ үшін $a^n - b^n$ санының ешбір $k < n$ үшін $a^k - b^k$-ны бөлмейтін жай бөлгіші бар. Ерекшеліктер: $2^6 - 1$, сондай-ақ $a + b$ екінің дәрежесі болатын $n = 2$.'),
  (r'Мощный «тяжёлый» инструмент для уравнений вида $a^x - 1 = p^y$ или $a^m - 1 \mid a^n + 1$. На олимпиадах его лучше применять, только если не получается элементарно (через порядок и LTE).',
   r'A powerful "heavy" tool for equations like $a^x - 1 = p^y$ or $a^m - 1 \mid a^n + 1$. In olympiads use it only when an elementary approach (order and LTE) fails.',
   r'$a^x - 1 = p^y$ немесе $a^m - 1 \mid a^n + 1$ түріндегі теңдеулер үшін қуатты «ауыр» құрал. Олимпиадада оны элементар тәсіл (рет және LTE) нәтиже бермегенде ғана қолданған дұрыс.'),
  (r'$2^4 - 1 = 15$: делитель 5 новый ($2^1 - 1 = 1$, $2^2 - 1 = 3$, $2^3 - 1 = 7$). А $2^6 - 1 = 63 = 3^2 \cdot 7$ — исключение.',
   r'$2^4 - 1 = 15$: the divisor 5 is new ($2^1 - 1 = 1$, $2^2 - 1 = 3$, $2^3 - 1 = 7$). But $2^6 - 1 = 63 = 3^2 \cdot 7$ is the exception.',
   r'$2^4 - 1 = 15$: 5 бөлгіші жаңа ($2^1 - 1 = 1$, $2^2 - 1 = 3$, $2^3 - 1 = 7$). Ал $2^6 - 1 = 63 = 3^2 \cdot 7$ — ерекшелік.'))

if __name__ == '__main__':
    import json, sys
    from theorems1 import TOPICS, TH
    out = sys.argv[1]
    json.dump([dict(id=i, title=dict(zip(('ru','en','kk'), t))) for i, t in TOPICS], open(out + '/topics.json', 'w'), ensure_ascii=False, indent=1)
    json.dump(TH, open(out + '/theorems.json', 'w'), ensure_ascii=False, indent=1)
    print(len(TH), 'theorems')
