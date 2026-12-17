/* Operating Systems question bank.
   Every text is { hy, en } and follows the language switch. Plain strings are the same in both.
   A variant = 6 multiple choice (6 pts) + 2 short answers (8 pts) + 1 problem (18 pts) + 1 terminal task (30 pts) = 100.
   Sources: the OS Exam Study Guide, the "Process-ներ, Thread-ներ և Concurrency" lecture and the
   "Users, Groups and Permissions" practical guide (exercises 1–15). Numeric answers were computed
   with a script, not by hand.
   To add a question: copy a line in MC / SHORT / PROB / TERM. In MC the right answer is ALWAYS written first;
   the order is shuffled per variant. Give it a new unique id. */
(function () {
  const T = (hy, en) => ({ hy, en });

  const topics = {
    kernel: T('OS և kernel', 'OS and kernel'),
    fs: T('File system և path-եր', 'File system and paths'),
    cmd: T('Linux command-ներ', 'Linux commands'),
    perm: T('Permission-ներ', 'Permissions'),
    users: T('User-ներ և group-եր', 'Users and groups'),
    proc: T('Process-ներ', 'Processes'),
    fork: T('fork() և exec()', 'fork() and exec()'),
    thread: T('Thread-ներ', 'Threads'),
    sync: T('Race condition և synchronization', 'Race conditions and synchronization'),
    sched: T('CPU scheduling', 'CPU scheduling'),
    mem: T('Memory և paging', 'Memory and paging'),
    vm: T('Virtual memory', 'Virtual memory')
  };

  const sections = [
    { id: 'mc', label: T('Թեստ', 'Multiple choice'), n: 6, each: '6' },
    { id: 'short', label: T('Կարճ պատասխան', 'Short answer'), n: 2, each: '8' },
    { id: 'problem', label: T('Խնդիր', 'Problem'), n: 1, each: '18' },
    { id: 'term', label: T('Terminal', 'Terminal'), n: 1, each: '30' }
  ];

  /* ---------- multiple choice: m(id, topic, question, [right, wrong, wrong, wrong], why, code) ---------- */
  const MC = [];
  const m = (id, topic, q, o, why, code) => MC.push({ id, topic, q, o, why, code, mono: o.every(x => typeof x === 'string') });

  // OS and kernel
  m('k1', 'kernel', T('Ի՞նչ է kernel-ը։', 'What is the kernel?'),
    [T('OS-ի միջուկը, որը կառավարում է CPU-ն, memory-ն և սարքերը', 'The core of the OS that manages the CPU, memory and devices'), T('Տեքստային խմբագրիչ', 'A text editor'), T('Գրաֆիկական desktop-ը', 'The graphical desktop'), T('Motherboard-ի BIOS chip-ը', 'The BIOS chip on the motherboard')],
    T('Kernel-ը աշխատում է kernel mode-ում և ռեսուրսները բաժանում է process-ների միջև։', 'The kernel runs in kernel mode and shares the resources between processes.'));
  m('k2', 'kernel', T('Ինչպե՞ս է user program-ը OS-ից ծառայություն խնդրում (օրինակ՝ file բացել)։', 'How does a user program ask the OS for a service, such as opening a file?'),
    [T('System call-ով (open, read, write…)', 'Through a system call (open, read, write…)'), T('Ուղղակի գրում է disk-ի վրա', 'It writes to the disk directly'), T('Խմբագրում է /etc/passwd-ը', 'It edits /etc/passwd'), T('Վերագործարկում է համակարգը', 'It restarts the computer')],
    T('System call-ը անցում է user mode-ից kernel mode, որտեղ kernel-ը կատարում է գործողությունը։', 'A system call switches from user mode to kernel mode, where the kernel does the work.'));
  m('k3', 'kernel', T('Ի՞նչ է shell-ը (օրինակ՝ bash)։', 'What is the shell (for example bash)?'),
    [T('Program, որը կարդում է command-ները և OS-ին խնդրում գործարկել դրանք', 'A program that reads commands and asks the OS to run them'), T('Kernel-ի մաս, որ աշխատում է kernel mode-ում', 'Part of the kernel that runs in kernel mode'), T('File system-ի տեսակ', 'A type of file system'), T('Hardware սարք', 'A hardware device')],
    T('Shell-ը սովորական user program է. այն command-ները փոխանցում է kernel-ին system call-երի միջոցով։', 'The shell is an ordinary user program; it passes commands to the kernel through system calls.'));
  m('k4', 'kernel', T('Ո՞ր mode-ում են աշխատում device driver-ները և scheduler-ը։', 'In which mode do device drivers and the scheduler run?'),
    ['Kernel mode', 'User mode', 'Safe mode', 'Guest mode'],
    T('User program-ները աշխատում են user mode-ում և hardware-ին ուղղակի մուտք չունեն։', 'User programs run in user mode and cannot touch the hardware directly.'));
  m('k5', 'kernel', T('Ի՞նչ է անում bootloader-ը (օրինակ՝ GRUB)։', 'What does the bootloader (for example GRUB) do?'),
    [T('Բեռնում է kernel-ը memory և գործարկում այն', 'Loads the kernel into memory and starts it'), T('Ստեղծում է user-ներ', 'Creates user accounts'), T('Ձևաչափում է disk-ը', 'Formats the disk'), T('Թարմացնում է OS-ը', 'Updates the operating system')],
    T('Firmware (BIOS/UEFI) → bootloader → kernel → init/systemd (PID 1)։', 'Firmware (BIOS/UEFI) → bootloader → kernel → init/systemd (PID 1).'));
  m('k6', 'kernel', T('Ո՞ր պնդումն է ճիշտ Linux kernel-ի մասին։', 'Which statement about the Linux kernel is true?'),
    [T('Monolithic kernel է, որը կարող է module-ներ բեռնել', 'It is a monolithic kernel that can load modules'), T('Microkernel է, և driver-ները user mode-ում են', 'It is a microkernel with drivers in user mode'), T('Աշխատում է միայն մեկ CPU-ի վրա', 'It runs on one CPU only'), T('Closed source է', 'It is closed source')],
    T('Linux-ում kernel-ի բոլոր հիմնական մասերը մեկ address space-ում են (monolithic), իսկ driver-ները կարող են բեռնվել որպես module։', 'In Linux the main kernel parts share one address space (monolithic), and drivers can be loaded as modules.'));
  m('k7', 'kernel', T('Interrupt-ը…', 'An interrupt is…'),
    [T('ազդանշան, որը CPU-ին ստիպում է դադարեցնել ընթացիկ գործը և կատարել handler', 'a signal that makes the CPU pause its work and run a handler'), T('program-ի սխալ, որը միշտ անջատում է համակարգը', 'a program error that always shuts the system down'), T('command, որը ջնջում է process-ը', 'a command that deletes a process'), T('file-ի տեսակ', 'a kind of file')],
    T('Օրինակ՝ keyboard-ը կամ timer-ը interrupt է ուղարկում, և kernel-ը մշակում է այն։', 'For example the keyboard or the timer sends an interrupt and the kernel handles it.'));

  // File system and paths
  m('f1', 'fs', T('Ինչո՞վ է սկսվում absolute path-ը։', 'What does an absolute path start with?'), ['/', '~', '.', '..'],
    T('Absolute path-ը սկսվում է root directory-ից (/)։ Relative path-ը սկսվում է ընթացիկ directory-ից։', 'An absolute path starts at the root directory (/). A relative path starts from the current directory.'));
  m('f2', 'fs', T('Ընթացիկ directory-ն `/home/student/docs` է։ Որտե՞ղ կլինեք `cd ../..`-ից հետո։', 'The current directory is `/home/student/docs`. Where are you after `cd ../..`?'), ['/home', '/', '/home/student', '/docs'],
    T('Ամեն `..` բարձրանում է մեկ մակարդակ. docs → student → home։', 'Each `..` goes up one level: docs → student → home.'));
  m('f3', 'fs', T('Ո՞րն է relative path։', 'Which one is a relative path?'), ['docs/report.txt', '/etc/passwd', '/home/student', '/'],
    T('Relative path-ը չի սկսվում `/`-ով։', 'A relative path does not start with `/`.'));
  m('f4', 'fs', T('Որտե՞ղ են պահվում համակարգի configuration file-երը։', 'Where are the system configuration files kept?'), ['/etc', '/bin', '/tmp', '/home'],
    T('/etc-ում են passwd, group, shadow և այլ կարգավորումներ։', '/etc holds passwd, group, shadow and other settings.'));
  m('f5', 'fs', T('Որտե՞ղ են սովորական user-ների home directory-ները։', 'Where are ordinary users’ home directories?'), ['/home', '/root', '/usr', '/var'],
    T('/root-ը միայն root user-ի home-ն է։', '/root is the home of the root user only.'));
  m('f6', 'fs', T('Ի՞նչ ՉԻ պահում inode-ը։', 'What does an inode NOT store?'),
    [T('File-ի անունը', 'The file name'), T('Owner-ը և group-ը', 'The owner and group'), T('Permission-ները', 'The permissions'), T('Data block-երի հասցեները', 'The addresses of the data blocks')],
    T('Անունը պահվում է directory-ի գրառման մեջ, որը անունը կապում է inode-ի համարի հետ (`ls -i`)։', 'The name lives in the directory entry, which links the name to the inode number (`ls -i`).'));
  m('f7', 'fs', T('Ո՞ր file-երն են hidden Linux-ում։', 'Which files are hidden in Linux?'),
    [T('Որոնց անունը սկսվում է կետով (.)', 'Files whose names start with a dot (.)'), T('Որոնք extension չունեն', 'Files with no extension'), T('Root-ին պատկանող file-երը', 'Files owned by root'), T('Դատարկ file-երը', 'Empty files')],
    T('`ls -a`-ն ցույց է տալիս նաև դրանք։', '`ls -a` shows them too.'));
  m('f8', 'fs', T('Ի՞նչ է նշանակում `~`-ը։', 'What does `~` mean?'),
    [T('Ընթացիկ user-ի home directory-ն', 'The current user’s home directory'), T('Root directory-ն', 'The root directory'), T('Նախորդ directory-ն', 'The previous directory'), T('/tmp directory-ն', 'The /tmp directory')],
    T('student-ի համար `~` = `/home/student`։', 'For student, `~` = `/home/student`.'));
  m('f9', 'fs', T('`ls -l`-ի տողի առաջին նիշը `d` է։ Ի՞նչ է դա նշանակում։', 'The first character of an `ls -l` line is `d`. What does it mean?'),
    [T('Directory է', 'It is a directory'), T('File-ը ջնջված է', 'The file is deleted'), T('File-ը hidden է', 'The file is hidden'), T('Symbolic link է', 'It is a symbolic link')],
    T('`-` սովորական file, `d` directory, `l` symbolic link։', '`-` is a regular file, `d` a directory, `l` a symbolic link.'));

  // Commands
  m('c1', 'cmd', T('Ի՞նչ է անում `mkdir -p a/b/c`-ն։', 'What does `mkdir -p a/b/c` do?'),
    [T('Ստեղծում է a, a/b և a/b/c՝ բացակայող parent-ներով', 'Creates a, a/b and a/b/c, including the missing parents'), T('Ջնջում է a/b/c-ն', 'Deletes a/b/c'), T('Ստեղծում է «a/b/c» անունով մեկ file', 'Creates one file named “a/b/c”'), T('Ցույց է տալիս a/b/c-ի պարունակությունը', 'Lists the contents of a/b/c')],
    T('Առանց `-p`-ի mkdir-ը սխալ կտա, եթե a/b-ն գոյություն չունի։', 'Without `-p`, mkdir fails when a/b does not exist.'));
  m('c2', 'cmd', T('Ո՞րն է `>`-ի և `>>`-ի տարբերությունը։', 'What is the difference between `>` and `>>`?'),
    [T('`>`-ը վերագրում է file-ը, `>>`-ը ավելացնում է վերջում', '`>` overwrites the file, `>>` appends to the end'), T('`>`-ը ավելացնում է, `>>`-ը վերագրում', '`>` appends, `>>` overwrites'), T('Տարբերություն չկա', 'There is no difference'), T('`>>`-ը կարդում է file-ից', '`>>` reads from the file')],
    T('Երկուսն էլ ստեղծում են file-ը, եթե այն չկա։', 'Both create the file if it does not exist.'));
  m('c3', 'cmd', T('Ի՞նչ է անում `mv a.txt b.txt`-ը նույն directory-ում։', 'What does `mv a.txt b.txt` do in the same directory?'),
    [T('Վերանվանում է a.txt-ը b.txt', 'Renames a.txt to b.txt'), T('Պատճենում է a.txt-ը b.txt', 'Copies a.txt to b.txt'), T('Ջնջում է երկուսն էլ', 'Deletes both files'), T('Միացնում է երկու file-երը', 'Joins the two files')],
    T('mv-ը տեղափոխում է կամ վերանվանում։ Պատճենը cp-ն է։', 'mv moves or renames. Copying is cp.'));
  m('c4', 'cmd', T('`docs` directory-ն դատարկ չէ։ Ի՞նչ կլինի `rmdir docs`-ից։', 'The `docs` directory is not empty. What happens with `rmdir docs`?'),
    [T('Սխալ. rmdir-ը ջնջում է միայն դատարկ directory', 'An error: rmdir removes only empty directories'), T('Կջնջվի ամբողջ պարունակությամբ', 'It is deleted with everything inside'), T('Կտեղափոխվի Trash', 'It moves to the Trash'), T('Կջնջվեն միայն file-երը', 'Only the files are deleted')],
    T('Ոչ դատարկ directory-ի համար օգտագործում են `rm -r docs`։', 'For a non-empty directory use `rm -r docs`.'));
  m('c5', 'cmd', T('Ի՞նչ է նշանակում `cmd1 && cmd2`-ը։', 'What does `cmd1 && cmd2` mean?'),
    [T('cmd2-ը կաշխատի միայն եթե cmd1-ը հաջող ավարտվի', 'cmd2 runs only if cmd1 succeeds'), T('cmd2-ը կաշխատի միայն եթե cmd1-ը ձախողվի', 'cmd2 runs only if cmd1 fails'), T('cmd1-ի output-ը կգնա cmd2-ին', 'cmd1’s output goes into cmd2'), T('Երկուսը կաշխատեն միաժամանակ', 'Both run at the same time')],
    T('`||`-ը աշխատեցնում է երկրորդը ձախողման դեպքում, իսկ `|` (pipe)-ը փոխանցում է output-ը։', '`||` runs the second one on failure, and `|` (a pipe) passes the output along.'));
  m('c6', 'cmd', T('Ի՞նչ է անում `|`-ը `ls | wc -l`-ում։', 'What does `|` do in `ls | wc -l`?'),
    [T('Առաջին command-ի output-ը տալիս է երկրորդին որպես input', 'Sends the first command’s output to the second as input'), T('Աշխատեցնում է երկուսը առանձին', 'Runs the two separately'), T('Output-ը պահում է «wc» անունով file-ում', 'Saves the output to a file named “wc”'), T('Երկրորդը աշխատում է միայն սխալի դեպքում', 'Runs the second only on error')],
    T('Այստեղ wc -l-ը հաշվում է ls-ի տողերը, այսինքն՝ անունների քանակը։', 'Here wc -l counts the lines from ls, which is the number of names.'));
  m('c7', 'cmd', T('Ի՞նչ է ցույց տալիս `ls -a`-ն։', 'What does `ls -a` show?'),
    [T('Բոլոր անունները, այդ թվում hidden file-երը', 'All names, including hidden files'), T('Երկար ձևաչափ՝ permission-ներով', 'The long format with permissions'), T('Միայն directory-ները', 'Directories only'), T('Չափով դասավորված ցուցակ', 'A list sorted by size')],
    T('Երկար ձևաչափը `ls -l` է։', 'The long format is `ls -l`.'));
  m('c8', 'cmd', T('Ինչի՞ համար է `-r`-ը `cp -r src dst`-ում։', 'What is `-r` for in `cp -r src dst`?'),
    [T('Պատճենում է directory-ն ամբողջ պարունակությամբ', 'Copies a directory with everything inside'), T('Պատճենելուց հետո ջնջում է src-ն', 'Deletes src after copying'), T('Պատճենում է միայն read-only file-երը', 'Copies only read-only files'), T('Վերանվանում է src-ն', 'Renames src')],
    T('`-r` = recursive։', '`-r` means recursive.'));
  m('c9', 'cmd', T('`notes.txt`-ը արդեն կա։ Ի՞նչ է անում `touch notes.txt`-ը։', '`notes.txt` already exists. What does `touch notes.txt` do?'),
    [T('Թարմացնում է ժամանակը, պարունակությունը մնում է', 'Updates its timestamp; the content stays'), T('Դատարկում է file-ը', 'Empties the file'), T('Սխալ է տալիս', 'Prints an error'), T('Ստեղծում է notes(1).txt', 'Creates notes(1).txt')],
    T('touch-ը ստեղծում է file, եթե այն չկա, իսկ եթե կա՝ միայն ժամանակն է փոխում։', 'touch creates the file if it is missing; otherwise it only changes the time.'));
  m('c10', 'cmd', T('Ի՞նչ է անում `rm -r project`-ը։', 'What does `rm -r project` do?'),
    [T('Ջնջում է directory-ն և ամբողջ պարունակությունը', 'Deletes the directory and everything inside'), T('Ջնջում է միայն դատարկ directory', 'Deletes it only if it is empty'), T('Տեղափոխում է Trash', 'Moves it to the Trash'), T('Վերանվանում է այն', 'Renames it')],
    T('Terminal-ում Trash չկա. rm-ը ջնջում է անվերադարձ։', 'There is no Trash in the terminal: rm deletes for good.'));
  m('c11', 'cmd', T('Ի՞նչ է հաշվում `wc -l file.txt`-ը։', 'What does `wc -l file.txt` count?'),
    [T('Տողերը', 'Lines'), T('Բառերը', 'Words'), T('Նիշերը', 'Characters'), T('File-երը directory-ում', 'Files in the directory')],
    T('`-w` բառեր, `-c` byte-եր, `-l` տողեր։', '`-w` words, `-c` bytes, `-l` lines.'));
  m('c12', 'cmd', T('Ի՞նչ է անում `grep error app.log`-ը։', 'What does `grep error app.log` do?'),
    [T('Տպում է app.log-ի այն տողերը, որոնք պարունակում են «error»', 'Prints the lines of app.log that contain “error”'), T('Ջնջում է «error» պարունակող տողերը', 'Deletes the lines that contain “error”'), T('Հաշվում է file-երը', 'Counts the files'), T('«error»-ը փոխարինում է դատարկով', 'Replaces “error” with nothing')],
    T('Քանակի համար՝ `grep -c error app.log`։', 'For a count use `grep -c error app.log`.'));
  m('c13', 'cmd', T('Ո՞ր command-ն է ցույց տալիս ընթացիկ directory-ի ամբողջական path-ը։', 'Which command prints the full path of the current directory?'), ['pwd', 'cd', 'ls', 'whoami'],
    T('pwd = print working directory։', 'pwd = print working directory.'));

  // Permissions
  m('p1', 'perm', T('`-rwxr-x---`-ը թվով՝', '`-rwxr-x---` as a number is'), ['750', '751', '640', '755'],
    T('rwx = 4+2+1 = 7, r-x = 4+1 = 5, --- = 0։', 'rwx = 4+2+1 = 7, r-x = 4+1 = 5, --- = 0.'));
  m('p2', 'perm', T('`chmod 644 file`-ից հետո `ls -l`-ը ցույց կտա', 'After `chmod 644 file`, `ls -l` shows'), ['-rw-r--r--', '-rw-rw-r--', '-rwxr--r--', '-rw-r-----'],
    T('6 = rw-, 4 = r--, 4 = r--։', '6 = rw-, 4 = r--, 4 = r--.'));
  m('p3', 'perm', T('Դուք file-ի owner-ն եք և նաև նրա group-ում եք։ Ո՞ր permission set-ն է կիրառվում։', 'You own a file and you are also in its group. Which permission set applies?'),
    [T('Միայն owner-ի set-ը', 'Only the owner set'), T('Owner-ի և group-ի set-երը գումարվում են', 'The owner and group sets add up'), T('Միայն group-ի set-ը', 'Only the group set'), T('Որն ավելի շատ իրավունք է տալիս', 'Whichever gives more rights')],
    T('Linux-ը ընտրում է ճիշտ մեկ set՝ owner → group → others, և կանգ է առնում։', 'Linux picks exactly one set, owner → group → others, and stops.'));
  m('p4', 'perm', T('`----rwx--- 1 alice developers odd.txt`։ alice-ը developers-ում է։ Կարո՞ղ է alice-ը կարդալ file-ը։', '`----rwx--- 1 alice developers odd.txt`. alice is in developers. Can alice read the file?'),
    [T('Ոչ. alice-ը owner է, իսկ owner set-ը դատարկ է', 'No. alice is the owner, and the owner set is empty'), T('Այո, group-ը ունի rwx', 'Yes, the group has rwx'), T('Այո, owner-ը միշտ կարող է կարդալ', 'Yes, an owner can always read'), T('Միայն եթե file-ը դատարկ է', 'Only if the file is empty')],
    T('Owner set-ը կիրառվում է, և Linux-ը group-ին այլևս չի նայում։ Որպես owner՝ նա կարող է chmod-ով ուղղել։', 'The owner set applies and Linux never looks at the group. As the owner she can still fix it with chmod.'));
  m('p5', 'perm', T('Ի՞նչ է պետք file ջնջելու համար։', 'What do you need to delete a file?'),
    [T('w և x այն directory-ի վրա, որտեղ file-ն է', 'w and x on the directory that holds it'), T('w file-ի վրա', 'w on the file'), T('Լինել file-ի owner-ը', 'To own the file'), T('r file-ի վրա', 'r on the file')],
    T('Ջնջելը directory-ի գրառումը փոխելն է, ուստի կարևոր է directory-ի permission-ը (բացի sticky directory-ից)։', 'Deleting changes the directory entry, so the directory’s permission matters (except in a sticky directory).'));
  m('p6', 'perm', T('Directory-ն ունի `r`, բայց չունի `x` ձեզ համար։ Ի՞նչ կարող եք անել։', 'A directory gives you `r` but not `x`. What can you do?'),
    [T('Տեսնել անունները, բայց ոչ բացել ներսի file-երը', 'List the names but not open the files inside'), T('Ամեն ինչ', 'Everything'), T('Ոչինչ', 'Nothing'), T('Բացել file-երը, բայց ոչ տեսնել անունները', 'Open the files but not list the names')],
    T('`r`-ը թույլ է տալիս կարդալ անունները, `x`-ը՝ մտնել և հասնել file-երին։', '`r` lets you read the names; `x` lets you enter and reach the files.'));
  m('p7', 'perm', T('Directory-ն ունի `x`, բայց չունի `r` ձեզ համար։ Ի՞նչ կարող եք անել։', 'A directory gives you `x` but not `r`. What can you do?'),
    [T('Բացել file-ը, եթե գիտեք նրա անունը, բայց չեք կարող `ls` անել', 'Open a file if you know its name, but you cannot `ls`'), T('`ls` անել, բայց ոչ բացել file-երը', '`ls` it, but not open the files'), T('Ոչինչ', 'Nothing'), T('Ջնջել ցանկացած file', 'Delete any file')],
    T('Ինչպես ուսուցչի Exercise 10-ում՝ 711 directory-ով։', 'As in the teacher’s Exercise 10 with a 711 directory.'));
  m('p8', 'perm', T('umask-ը 022 է։ Ի՞նչ mode կունենա նոր file-ը։', 'The umask is 022. What mode does a new file get?'), ['644', '755', '622', '600'],
    T('File-ի հիմքը 666 է. 666 − 022 = 644։ Directory-ի հիմքը 777 է։', 'Files start from 666: 666 − 022 = 644. Directories start from 777.'));
  m('p9', 'perm', T('umask-ը 027 է։ Ի՞նչ mode կունենա նոր directory-ն։', 'The umask is 027. What mode does a new directory get?'), ['750', '640', '027', '755'],
    T('777 − 027 = 750։', '777 − 027 = 750.'));
  m('p10', 'perm', T('/tmp-ն ունի mode 1777։ Ի՞նչ է անում 1-ը (sticky bit)։', '/tmp has mode 1777. What does the 1 (sticky bit) do?'),
    [T('Յուրաքանչյուրը կարող է ջնջել միայն իր file-երը', 'Users can delete only their own files there'), T('Ոչ ոք չի կարող գրել այնտեղ', 'Nobody can write there'), T('File-երը ջնջվում են ամեն ժամ', 'Files are deleted every hour'), T('Նոր file-երը ստանում են directory-ի group-ը', 'New files get the directory’s group')],
    T('Վերջին տարբերակը setgid-ն է (2), ոչ sticky-ն (1)։', 'The last option describes setgid (2), not sticky (1).'));
  m('p11', 'perm', T('Ի՞նչ է անում setgid bit-ը directory-ի վրա (`chmod 2770`)։', 'What does the setgid bit do on a directory (`chmod 2770`)?'),
    [T('Նոր file-երը ժառանգում են directory-ի group-ը', 'New files inherit the directory’s group'), T('Յուրաքանչյուրը ջնջում է միայն իր file-երը', 'Users delete only their own files'), T('Program-ը աշխատում է owner-ի իրավունքներով', 'Programs run with the owner’s rights'), T('Directory-ն դառնում է read-only', 'The directory becomes read-only')],
    T('Սա team folder-ի հիմքն է (Exercise 11)։ Group write-ը գալիս է umask-ից կամ chmod-ից։', 'This is the base of a team folder (Exercise 11). Group write comes from the umask or chmod.'));
  m('p12', 'perm', T('`-rwsr-xr-x root root /usr/bin/passwd`։ Ի՞նչ է նշանակում `s`-ը։', '`-rwsr-xr-x root root /usr/bin/passwd`. What does the `s` mean?'),
    [T('Setuid. program-ը աշխատում է file-ի owner-ի (root) իրավունքներով', 'setuid: the program runs with the file owner’s (root’s) rights'), T('Sticky bit', 'The sticky bit'), T('File-ը socket է', 'The file is a socket'), T('Միայն system-ը կարող է կարդալ', 'Only the system can read it')],
    T('Այդ պատճառով սովորական user-ը կարող է փոխել իր password-ը /etc/shadow-ում։', 'That is why an ordinary user can change their password in /etc/shadow.'));
  m('p13', 'perm', T('`sudo chmod 2770 /srv/project`-ից հետո `ls -ld`-ը ցույց կտա', 'After `sudo chmod 2770 /srv/project`, `ls -ld` shows'), ['drwxrws---', 'drwxrwx--T', 'drwsrwx---', 'drwxrwxrwx'],
    T('2 = setgid. group-ի x-ի տեղում հայտնվում է `s`։', '2 = setgid: an `s` appears in place of the group x.'));
  m('p14', 'perm', T('Ի՞նչ է անում `chmod g=u file`-ը։', 'What does `chmod g=u file` do?'),
    [T('Group-ը ստանում է owner-ի նույն թույլտվությունները', 'The group gets the same permissions as the owner'), T('Owner-ը դառնում է group-ը', 'The owner becomes the group'), T('Group-ը կորցնում է բոլոր թույլտվությունները', 'The group loses all permissions'), T('File-ը տրվում է user-ի group-ին', 'The file is given to the user’s group')],
    T('Symbolic mode-ում `=`-ը սահմանում է ճշգրիտ, իսկ `u`-ն պատճենում է owner-ի բիթերը։', 'In symbolic mode `=` sets exactly, and `u` copies the owner’s bits.'));
  m('p15', 'perm', T('`ls -ld /srv/marketing` → `drwxrws--T`։ Ի՞նչ է նշանակում մեծատառ `T`-ն։', '`ls -ld /srv/marketing` → `drwxrws--T`. What does the capital `T` mean?'),
    [T('Sticky bit-ը կա, իսկ others-ը x չունի', 'The sticky bit is set and others have no x'), T('Sticky bit-ը սխալ է', 'The sticky bit is broken'), T('Others-ը կարող են ամեն ինչ', 'Others can do everything'), T('Setuid կա', 'setuid is set')],
    T('3770 = setgid (2) + sticky (1) + 770 (Exercise 14)։ Փոքրատառ `t` կլիներ, եթե others-ը x ունենային։', '3770 = setgid (2) + sticky (1) + 770 (Exercise 14). A small `t` would mean others also have x.'));
  m('p16', 'perm', T('Ո՞վ կարող է կատարել `chmod` file-ի վրա։', 'Who can run `chmod` on a file?'),
    [T('File-ի owner-ը կամ root-ը', 'The file’s owner or root'), T('Group-ի ցանկացած անդամ', 'Any member of the group'), T('Յուրաքանչյուրը, ով ունի w', 'Anyone with w'), T('Յուրաքանչյուրը, ով ունի x directory-ի վրա', 'Anyone with x on the directory')],
    T('Ownership-ը փոխում է chown-ը, և դա կարող է անել միայն root-ը։', 'chown changes ownership, and only root can do that.'));
  m('p17', 'perm', T('Ի՞նչ է անում `chmod o-rwx secret.txt`-ը։', 'What does `chmod o-rwx secret.txt` do?'),
    [T('Others-ից վերցնում է բոլոր թույլտվությունները', 'Removes every permission from others'), T('Others-ին տալիս է բոլոր թույլտվությունները', 'Gives others every permission'), T('Owner-ից վերցնում է rwx', 'Removes rwx from the owner'), T('Ջնջում է file-ը', 'Deletes the file')],
    T('`-`-ը վերցնում է, `+`-ը ավելացնում, `=`-ը սահմանում ճշգրիտ։', '`-` removes, `+` adds, `=` sets exactly.'));

  // Users and groups
  m('u1', 'users', T('Ի՞նչ կլինի `sudo usermod -G ops bob`-ից (առանց `-a`)։', 'What happens after `sudo usermod -G ops bob` (without `-a`)?'),
    [T('bob-ի բոլոր լրացուցիչ group-երը փոխարինվում են միայն ops-ով', 'bob’s supplementary groups are replaced by ops alone'), T('bob-ը ավելացվում է ops-ին, մնացածը մնում են', 'bob is added to ops and keeps the rest'), T('bob-ի primary group-ը դառնում է ops', 'bob’s primary group becomes ops'), T('ops group-ը ջնջվում է', 'The ops group is deleted')],
    T('«Դասական սխալ»՝ միշտ `-aG` (append)։ Primary group-ը փոխում է `-g`-ն։', 'The classic mistake: always use `-aG` (append). `-g` changes the primary group.'));
  m('u2', 'users', T('Որտե՞ղ են պահվում password-ների hash-երը։', 'Where are the password hashes stored?'), ['/etc/shadow', '/etc/passwd', '/etc/group', '/home/.passwords'],
    T('/etc/shadow-ը կարդալ կարող է միայն root-ը, իսկ /etc/passwd-ը՝ բոլորը։', 'Only root can read /etc/shadow; everyone can read /etc/passwd.'));
  m('u3', 'users', T('`alice:x:1001:1001:Alice Smith:/home/alice:/bin/bash`։ Ի՞նչ է վերջին field-ը։', '`alice:x:1001:1001:Alice Smith:/home/alice:/bin/bash`. What is the last field?'),
    [T('Login shell-ը', 'The login shell'), T('Home directory-ն', 'The home directory'), T('Comment-ը (լրիվ անունը)', 'The comment (full name)'), T('GID-ը', 'The GID')],
    T('Յոթ field՝ name : x : UID : GID : comment : home : shell։', 'Seven fields: name : x : UID : GID : comment : home : shell.'));
  m('u4', 'users', T('Ի՞նչ է անում `-m`-ը `useradd -m alice`-ում։', 'What does `-m` do in `useradd -m alice`?'),
    [T('Ստեղծում է home directory-ն', 'Creates the home directory'), T('User-ին դարձնում է admin', 'Makes the user an admin'), T('Սահմանում է password', 'Sets the password'), T('Ստեղծում է mail account', 'Creates a mail account')],
    T('Առանց `-m`-ի Ubuntu-ում home directory չի ստեղծվում, իսկ shell-ը /bin/sh է (ավելացրեք `-s /bin/bash`)։', 'Without `-m` Ubuntu creates no home directory and the shell is /bin/sh (add `-s /bin/bash`).'));
  m('u5', 'users', T('developers-ը alice-ի primary group-ն է։ Ի՞նչ կլինի `sudo groupdel developers`-ից։', 'developers is alice’s primary group. What happens with `sudo groupdel developers`?'),
    [T('Հրաժարվում է. user-ի primary group-ը ջնջել չի կարելի', 'It refuses: a user’s primary group cannot be deleted'), T('Ջնջվում է նաև alice-ը', 'alice is deleted too'), T('Group-ը ջնջվում է, alice-ը մնում է առանց group-ի', 'The group is deleted and alice has no group'), T('alice-ը տեղափոխվում է users group', 'alice is moved to the users group')],
    T('Նախ փոխեք alice-ի primary group-ը կամ ջնջեք user-ին։', 'First change alice’s primary group or delete the user.'));
  m('u6', 'users', T('Ի՞նչ է ցույց տալիս `getent group developers`-ը։', 'What does `getent group developers` show?'),
    [T('Group-ը և նրա supplementary անդամները', 'The group and its supplementary members'), T('Բոլոր անդամները, նաև նրանց, ում primary group-ն է', 'Every member, including users whose primary group it is'), T('Անդամների password-ները', 'The members’ passwords'), T('Group-ին պատկանող file-երը', 'The files owned by the group')],
    T('Primary group-ով անդամներին ցույց է տալիս `id`-ն։', '`id` shows members whose primary group it is.'));
  m('u7', 'users', T('Ո՞րն է root user-ի UID-ը։', 'What is the root user’s UID?'), ['0', '1', '1000', '65534'],
    T('Սովորական user-ները Ubuntu-ում սկսվում են 1000-ից։', 'Ordinary users start at 1000 on Ubuntu.'));
  m('u8', 'users', T('Ի՞նչ է անում `sudo gpasswd -d bob developers`-ը։', 'What does `sudo gpasswd -d bob developers` do?'),
    [T('Հեռացնում է bob-ին միայն developers-ից', 'Removes bob from developers only'), T('Ջնջում է bob user-ին', 'Deletes the user bob'), T('Ջնջում է developers group-ը', 'Deletes the developers group'), T('Հեռացնում է bob-ին բոլոր group-երից', 'Removes bob from every group')],
    T('Մյուս group-երը մնում են (Exercise 12)։', 'His other groups stay (Exercise 12).'));
  m('u9', 'users', T('alice-ին ավելացրիք developers-ին, բայց իր բաց terminal-ում նա դեռ մուտք չունի։ Ինչո՞ւ։', 'You added alice to developers, but in her open terminal she still has no access. Why?'),
    [T('Group-ի փոփոխությունը գործում է նոր login session-ում (կամ newgrp-ից հետո)', 'Group changes apply to new login sessions (or after newgrp)'), T('Պետք է վերագործարկել համակարգը', 'The computer must be restarted'), T('usermod-ը չի աշխատում', 'usermod does not work'), T('Group-ը պետք է ջնջել և նորից ստեղծել', 'The group must be deleted and created again')],
    T('Բաց session-ը պահում է իր հին group-երը։', 'An open session keeps its old groups.'));
  m('u10', 'users', T('Ubuntu-ում ո՞ր group-ի անդամները կարող են օգտագործել sudo։', 'On Ubuntu, members of which group may use sudo?'), ['sudo', 'wheel', 'root', 'users'],
    T('Debian/Ubuntu-ում՝ sudo, Fedora/RHEL-ում՝ wheel։', 'Debian/Ubuntu use sudo; Fedora/RHEL use wheel.'));

  // Processes
  m('r1', 'proc', T('Ո՞րն է program-ի և process-ի տարբերությունը։', 'What is the difference between a program and a process?'),
    [T('Process-ը կատարման ընթացքում գտնվող program է՝ իր address space-ով և PID-ով', 'A process is a program in execution, with its own address space and PID'), T('Նույն բանն են', 'They are the same thing'), T('Program-ը memory-ում է, process-ը՝ disk-ի վրա', 'A program lives in memory, a process on disk'), T('Process-ը պարզապես file է', 'A process is just a file')],
    T('Program-ը պասիվ է (բաղադրատոմս), process-ը՝ ակտիվ (եփելու գործընթաց)։ Մեկ program → շատ process։', 'A program is passive (a recipe); a process is active (the cooking). One program → many processes.'));
  m('r2', 'proc', T('Ի՞նչ է պահում PCB-ն (Process Control Block)։', 'What does the PCB (Process Control Block) hold?'),
    [T('PID, state, PC և register-ներ, բաց file-եր', 'PID, state, PC and registers, open files'), T('Միայն program-ի source code-ը', 'Only the program’s source code'), T('Disk-ի ամբողջ պարունակությունը', 'The whole disk'), T('User-ի password-ը', 'The user’s password')],
    T('Linux-ում PCB-ն `struct task_struct`-ն է՝ process-ի «անձնագիրը»։', 'In Linux the PCB is `struct task_struct`, the process’s “passport”.'));
  m('r3', 'proc', T('Running process-ը I/O է խնդրում (օր.՝ file կարդալ)։ Ո՞ր state-ն է անցնում։', 'A running process asks for I/O (reads a file). Which state does it move to?'), ['waiting (blocked)', 'ready', 'new', 'terminated'],
    T('I/O-ի ավարտից հետո այն գնում է ready, ոչ թե անմիջապես running։', 'When the I/O finishes it goes to ready, not straight to running.'));
  m('r4', 'proc', T('Ե՞րբ է process-ը ready-ից անցնում running։', 'When does a process move from ready to running?'),
    [T('Երբ scheduler-ը ընտրում է այն (dispatch)', 'When the scheduler picks it (dispatch)'), T('Երբ I/O-ն ավարտվում է', 'When its I/O finishes'), T('Երբ այն ստեղծվում է', 'When it is created'), T('Երբ կանչում է exit()', 'When it calls exit()')],
    T('I/O-ի ավարտը waiting → ready անցումն է։', 'I/O completion is the waiting → ready move.'));
  m('r5', 'proc', T('Ի՞նչ է context switch-ը։', 'What is a context switch?'),
    [T('Մեկ process-ի state-ի պահպանում PCB-ում և մյուսի state-ի բեռնում', 'Saving one process’s state in its PCB and loading another’s'), T('Մեկ user-ից մյուսին անցնելը', 'Switching from one user to another'), T('Disk-ից RAM պատճենելը', 'Copying from disk to RAM'), T('Համակարգի վերագործարկում', 'Restarting the system')],
    T('Context switch-ի ընթացքում օգտակար աշխատանք չի կատարվում, ուստի այն overhead է։', 'No useful work happens during a context switch, so it is overhead.'));
  m('r6', 'proc', T('Ի՞նչ է zombie process-ը։', 'What is a zombie process?'),
    [T('Ավարտված child, որի parent-ը դեռ wait() չի կանչել', 'A finished child whose parent has not called wait() yet'), T('Child, որի parent-ը ավարտվել է', 'A child whose parent has ended'), T('Անվերջ ցիկլում գտնվող process', 'A process stuck in an endless loop'), T('Վիրուս', 'A virus')],
    T('Zombie-ն պահում է միայն իր exit status-ը process table-ում։ Երկրորդ տարբերակը orphan-ն է։', 'A zombie keeps only its exit status in the process table. The second option is an orphan.'));
  m('r7', 'proc', T('Ի՞նչ է կատարվում orphan process-ի հետ։', 'What happens to an orphan process?'),
    [T('Այն «որդեգրում» է init/systemd-ն (PID 1)', 'init/systemd (PID 1) adopts it'), T('Անմիջապես ջնջվում է', 'It is killed at once'), T('Դառնում է zombie ընդմիշտ', 'It becomes a zombie forever'), T('Ստանում է PID 0', 'It gets PID 0')],
    T('Orphan-ը child է, որի parent-ը ավարտվել է առաջինը։', 'An orphan is a child whose parent ended first.'));
  m('r8', 'proc', T('Ո՞ր segment-ում են պահվում function-ի local փոփոխականները։', 'Which segment holds a function’s local variables?'), ['stack', 'heap', 'text (code)', 'data'],
    T('Stack-ը աճում է function կանչելիս և փոքրանում վերադառնալիս։', 'The stack grows on each call and shrinks on return.'));
  m('r9', 'proc', T('Որտե՞ղ է հատկացվում `malloc()`-ով վերցված memory-ն։', 'Where does memory from `malloc()` come from?'), ['heap', 'stack', 'text (code)', 'data'],
    T('Heap-ը dynamic memory է և պետք է ազատել `free()`-ով։', 'The heap is dynamic memory and must be released with `free()`.'));
  m('r10', 'proc', T('Որտե՞ղ է պահվում `int count = 5;` global փոփոխականը։', 'Where is the global variable `int count = 5;` stored?'), ['data', 'stack', 'heap', 'text (code)'],
    T('Text-ում instruction-ներն են, data-ում՝ նախնական արժեքով global փոփոխականները։', 'Text holds the instructions; data holds initialised globals.'));
  m('r11', 'proc', T('Process-ների քանակը core-երից շատ է։ Ինչպե՞ս են նրանք բոլորը աշխատում։', 'There are more processes than cores. How do they all run?'),
    [T('Scheduler-ը հերթով տալիս է CPU-ն, context switch-երով', 'The scheduler gives them the CPU in turns, with context switches'), T('Մնացածը սպասում են, մինչև առաջինը ավարտվի', 'The rest wait until the first one ends'), T('Ամեն process ստանում է իր core-ը', 'Each process gets its own core'), T('Աշխատում են միայն մեկ անգամ', 'They run only once')],
    T('Այսպես է ստեղծվում միաժամանակության պատրանքը (concurrency)։', 'That is how the illusion of running at once (concurrency) is made.'));

  // fork() and exec()
  m('x1', 'fork', T('Ի՞նչ է վերադարձնում `fork()`-ը child process-ում։', 'What does `fork()` return in the child process?'), ['0', T('Parent-ի PID-ը', 'The parent’s PID'), '-1', '1'],
    T('Parent-ում վերադարձնում է child-ի PID-ը, սխալի դեպքում՝ −1։', 'In the parent it returns the child’s PID, and −1 on error.'));
  m('x2', 'fork', T('Ի՞նչ է վերադարձնում `fork()`-ը parent process-ում։', 'What does `fork()` return in the parent?'),
    [T('Child-ի PID-ը', 'The child’s PID'), '0', T('Իր սեփական PID-ը', 'Its own PID'), T('Միշտ −1', 'Always −1')],
    T('Այդպես parent-ը և child-ը գիտեն, թե որ ճյուղով գնալ։', 'That is how the parent and the child know which branch to take.'));
  m('x3', 'fork', T('Քանի՞ process կլինի ընդհանուր (սկզբնականի հետ)։', 'How many processes are there in total, the original included?'), ['8', '3', '4', '6'],
    T('Ամեն fork() կրկնապատկում է՝ 2³ = 8։', 'Each fork() doubles them: 2³ = 8.'), 'fork();\nfork();\nfork();');
  m('x4', 'fork', T('Քանի՞ անգամ կտպվի «hi»։', 'How many times is “hi” printed?'), ['4', '2', '3', '8'],
    T('Երկու fork() → 2² = 4 process, և ամեն մեկը տպում է մեկ անգամ։', 'Two fork() calls → 2² = 4 processes, each prints once.'), 'fork();\nfork();\nprintf("hi\\n");');
  m('x5', 'fork', T('Ի՞նչ է անում `exec()` ընտանիքի function-ը (օր.՝ execlp)։', 'What does an `exec()` family function (e.g. execlp) do?'),
    [T('Փոխարինում է process-ի program-ը նորով. PID-ը նույնն է մնում', 'Replaces the process’s program with a new one; the PID stays'), T('Ստեղծում է նոր child process', 'Creates a new child process'), T('Սպասում է child-ին', 'Waits for a child'), T('Ավարտում է parent-ը', 'Ends the parent')],
    T('Shell-ը կատարում է fork(), իսկ child-ը՝ exec()։', 'The shell does fork(), and the child does exec().'));
  m('x6', 'fork', T('Ի՞նչ է անում `wait()`-ը parent-ում։', 'What does `wait()` do in the parent?'),
    [T('Parent-ը սպասում է, մինչև child-ը ավարտվի', 'The parent waits until a child ends'), T('Child-ը սպասում է parent-ին', 'The child waits for the parent'), T('Process-ը քնում է 1 վայրկյան', 'The process sleeps for 1 second'), T('Ստեղծում է նոր process', 'Creates a new process')],
    T('wait()-ը նաև «մաքրում» է child-ի գրառումը, ուստի zombie չի մնում։', 'wait() also clears the child’s entry, so no zombie is left.'));
  m('x7', 'fork', T('`fork()`-ը վերադարձրեց −1։ Ի՞նչ է դա նշանակում։', '`fork()` returned −1. What does that mean?'),
    [T('Child չի ստեղծվել (սխալ)', 'No child was created (error)'), T('Սա child-ն է', 'This is the child'), T('Child-ը արդեն ավարտվել է', 'The child has already ended'), T('Parent-ը zombie է', 'The parent is a zombie')],
    T('Օրինակ՝ process-ների սահմանը լրացել է։', 'For example, the process limit was reached.'));
  m('x8', 'fork', T('Քանի՞ process կլինի ընդհանուր (սկզբնականի հետ)։', 'How many processes are there in total, the original included?'), ['3', '4', '2', '6'],
    T('Child-ում առաջին fork()-ը 0 է, ուստի `&&`-ը կանգ է առնում։ Երկրորդ fork()-ը կատարում է միայն parent-ը՝ 1 + 1 + 1 = 3։', 'In the child the first fork() is 0, so `&&` stops. Only the parent runs the second fork(): 1 + 1 + 1 = 3.'), 'fork() && fork();');

  // Threads
  m('h1', 'thread', T('Ի՞նչ են կիսում նույն process-ի thread-ները։', 'What do the threads of one process share?'),
    [T('Code-ը, data-ն, heap-ը և բաց file-երը', 'The code, data, heap and open files'), T('Stack-ը և register-ները', 'The stack and registers'), T('Ոչինչ', 'Nothing'), T('Միայն stack-ը', 'Only the stack')],
    T('Ամեն thread ունի իր stack-ը և register-ները (PC-ով)։', 'Each thread has its own stack and registers (with the PC).'));
  m('h2', 'thread', T('Ի՞նչ ունի ամեն thread առանձին։', 'What does each thread have of its own?'),
    [T('Stack և register-ներ (այդ թվում PC)', 'A stack and registers (including the PC)'), T('Heap', 'A heap'), T('Բաց file-երի աղյուսակ', 'An open-file table'), T('Code segment', 'A code segment')],
    T('Մնացածը process-ի մակարդակում է և կիսվում է։', 'The rest belongs to the process and is shared.'));
  m('h3', 'thread', T('Ո՞րն է concurrency-ի և parallelism-ի տարբերությունը։', 'What is the difference between concurrency and parallelism?'),
    [T('Parallelism-ը իրական միաժամանակություն է մի քանի core-ի վրա. concurrency-ն կարող է լինել նաև հերթափոխ մեկ core-ի վրա', 'Parallelism runs truly at once on several cores; concurrency can also be taking turns on one core'), T('Նույն բանն են', 'They are the same'), T('Concurrency-ն պահանջում է մի քանի core, parallelism-ը՝ մեկ', 'Concurrency needs several cores, parallelism one'), T('Parallelism-ը հնարավոր է միայն thread-ներով', 'Parallelism is possible only with threads')],
    T('Concurrency = կառուցվածք (շատ գործ միասին), parallelism = կատարում (իրապես միաժամանակ)։', 'Concurrency is structure (many tasks in progress); parallelism is execution (truly at once).'));
  m('h4', 'thread', T('Ինչո՞ւ է thread ստեղծելը ավելի «էժան», քան process ստեղծելը։', 'Why is creating a thread cheaper than creating a process?'),
    [T('Thread-ները կիսում են process-ի address space-ը', 'Threads share the process’s address space'), T('Thread-ները չունեն stack', 'Threads have no stack'), T('Thread-ները աշխատում են առանց CPU-ի', 'Threads run without the CPU'), T('Thread-ները պահվում են disk-ի վրա', 'Threads live on disk')],
    T('Նոր address space ստեղծելու կարիք չկա։', 'No new address space has to be built.'));
  m('h5', 'thread', T('Many-to-one մոդելում (user-level thread-ներ) մեկ thread-ը կանչում է blocking system call։ Ի՞նչ կլինի։', 'In the many-to-one model (user-level threads) one thread makes a blocking system call. What happens?'),
    [T('Ամբողջ process-ը block է լինում', 'The whole process blocks'), T('Block է լինում միայն այդ thread-ը', 'Only that thread blocks'), T('Kernel-ը ջնջում է thread-ը', 'The kernel kills the thread'), T('Մյուս thread-ները արագանում են', 'The other threads speed up')],
    T('Kernel-ը տեսնում է միայն մեկ execution unit, ուստի այն քնեցնում է ամբողջ process-ը։', 'The kernel sees only one unit of execution, so it puts the whole process to sleep.'));

  // Synchronization
  m('s1', 'sync', T('Ի՞նչ է race condition-ը։', 'What is a race condition?'),
    [T('Արդյունքը կախված է այն բանից, թե ինչ հերթականությամբ են thread-ները հասնում shared data-ին', 'The result depends on the order in which threads reach shared data'), T('Երկու process մրցում են CPU-ի համար', 'Two processes compete for the CPU'), T('Program-ը շատ արագ է աշխատում', 'The program runs too fast'), T('Disk-ը լցված է', 'The disk is full')],
    T('Ամենատարածվածը check-then-act հաջորդականությունն է առանց պաշտպանության։', 'The most common case is check-then-act without protection.'));
  m('s2', 'sync', T('Ի՞նչ է critical section-ը։', 'What is a critical section?'),
    [T('Code-ի մաս, որը աշխատում է shared data-ի հետ և չպետք է միաժամանակ կատարվի երկու thread-ում', 'Code that works on shared data and must not run in two threads at once'), T('Kernel-ի ամենակարևոր մասը', 'The most important part of the kernel'), T('Code, որը միշտ սխալ է տալիս', 'Code that always fails'), T('Program-ի առաջին տողը', 'The first line of a program')],
    T('Այն պաշտպանում են mutex-ով կամ semaphore-ով։', 'It is protected with a mutex or a semaphore.'));
  m('s3', 'sync', T('Ի՞նչ է անում mutex-ը։', 'What does a mutex do?'),
    [T('Critical section մտնել թույլ է տալիս միայն մեկ thread-ի', 'Lets only one thread into the critical section at a time'), T('Արագացնում է thread-ները', 'Speeds threads up'), T('Ստեղծում է նոր thread', 'Creates a new thread'), T('Ջնջում է shared data-ն', 'Deletes the shared data')],
    T('lock() → critical section → unlock()։', 'lock() → critical section → unlock().'));
  m('s4', 'sync', T('Deadlock-ի 4 պայմաններն են…', 'The four conditions for deadlock are…'),
    ['Mutual exclusion, hold and wait, no preemption, circular wait', 'Race condition, starvation, aging, preemption', 'Mutual exclusion, aging, round robin, paging', 'Hold and wait, context switch, fork, exec'],
    T('Բավական է խախտել մեկ պայման, և deadlock չի լինի։', 'Breaking any one condition prevents deadlock.'));
  m('s5', 'sync', T('Ինչո՞ւ `counter++`-ը atomic չէ։', 'Why is `counter++` not atomic?'),
    [T('Այն երեք քայլ է՝ read, add, write', 'It is three steps: read, add, write'), T('Որովհետև counter-ը int է', 'Because counter is an int'), T('Որովհետև այն շատ արագ է', 'Because it is too fast'), T('Այն atomic է միշտ', 'It is always atomic')],
    T('Երկու thread կարող են կարդալ նույն արժեքը, և մեկ ավելացում կկորչի։', 'Two threads can read the same value and one increment is lost.'));
  m('s6', 'sync', T('Երկու thread յուրաքանչյուրը 1000 անգամ կատարում է `counter++` առանց lock-ի (սկզբում 0)։ Ի՞նչ կարող է լինել արդյունքը։', 'Two threads each run `counter++` 1000 times without a lock (starting at 0). What can the result be?'),
    [T('2000 կամ ավելի քիչ', '2000 or less'), T('Միշտ ճիշտ 2000', 'Always exactly 2000'), T('2000-ից ավելի', 'More than 2000'), T('Միշտ 1000', 'Always 1000')],
    T('Կորած ավելացումների պատճառով արդյունքը կարող է փոքր լինել 2000-ից, բայց երբեք մեծ չէ։', 'Lost updates can make it smaller than 2000, but never larger.'));

  // CPU scheduling
  m('d1', 'sched', T('Ո՞րն է FCFS-ի հիմնական խնդիրը։', 'What is the main problem of FCFS?'),
    [T('Convoy effect. կարճ job-երը սպասում են երկարի հետևում', 'The convoy effect: short jobs wait behind a long one'), T('Starvation բարձր priority-ի համար', 'Starvation of high priority jobs'), T('Շատ context switch', 'Too many context switches'), T('Չի կարող իրականացվել', 'It cannot be built')],
    T('FCFS-ը non-preemptive է և պարզ, բայց միջին waiting time-ը կարող է մեծ լինել։', 'FCFS is non-preemptive and simple, but the average waiting time can be large.'));
  m('d2', 'sched', T('Ինչո՞վ է օպտիմալ SJF-ը։', 'In what way is SJF optimal?'),
    [T('Տալիս է նվազագույն միջին waiting time', 'It gives the minimum average waiting time'), T('Տալիս է նվազագույն context switch', 'It gives the fewest context switches'), T('Երբեք starvation չունի', 'It never starves anyone'), T('Ամենաարդարն է', 'It is the fairest')],
    T('Խնդիրն այն է, որ burst time-ը նախապես հայտնի չէ, և երկար job-երը կարող են starve լինել։', 'The catch: burst times are not known in advance, and long jobs can starve.'));
  m('d3', 'sched', T('Ի՞նչ է SRTF-ը։', 'What is SRTF?'),
    [T('SJF-ի preemptive տարբերակը', 'The preemptive version of SJF'), T('FCFS-ի preemptive տարբերակը', 'The preemptive version of FCFS'), T('Round Robin-ը մեծ quantum-ով', 'Round Robin with a large quantum'), T('Priority scheduling-ը aging-ով', 'Priority scheduling with aging')],
    T('Նոր process-ի գալուց CPU-ն տրվում է ամենափոքր մնացած ժամանակ ունեցողին։', 'When a process arrives, the CPU goes to the one with the shortest remaining time.'));
  m('d4', 'sched', T('Round Robin-ը շատ մեծ quantum-ով իրեն պահում է ինչպես…', 'Round Robin with a very large quantum behaves like…'), ['FCFS', 'SJF', 'SRTF', 'Priority'],
    T('Եթե quantum-ը մեծ է ամեն burst-ից, ոչ ոք չի ընդհատվում։', 'If the quantum is longer than every burst, nobody is interrupted.'));
  m('d5', 'sched', T('Ի՞նչ է լինում Round Robin-ում շատ փոքր quantum-ով։', 'What happens in Round Robin with a very small quantum?'),
    [T('Շատ context switch, overhead-ը մեծանում է', 'Many context switches, so the overhead grows'), T('Դառնում է FCFS', 'It becomes FCFS'), T('Waiting time-ը դառնում է 0', 'Waiting time becomes 0'), T('Starvation է լինում', 'Starvation appears')],
    T('Լավ quantum-ը մեծ է context switch-ի ժամանակից, բայց ոչ շատ մեծ։', 'A good quantum is much longer than a context switch, but not too long.'));
  m('d6', 'sched', T('Turnaround time = ?', 'Turnaround time = ?'), ['Completion − Arrival', 'Completion − Burst', 'Burst − Arrival', 'Waiting + Arrival'],
    T('Waiting time = Turnaround − Burst։', 'Waiting time = Turnaround − Burst.'));
  m('d7', 'sched', T('Waiting time = ?', 'Waiting time = ?'), ['Turnaround − Burst', 'Completion − Arrival', 'Burst − Turnaround', 'Arrival + Burst'],
    T('Turnaround = Completion − Arrival։', 'Turnaround = Completion − Arrival.'));
  m('d8', 'sched', T('Ինչպե՞ս են լուծում starvation-ը priority scheduling-ում։', 'How is starvation solved in priority scheduling?'),
    [T('Aging. սպասելիս priority-ն աստիճանաբար բարձրանում է', 'Aging: priority rises the longer a process waits'), T('Ավելի մեծ quantum', 'A larger quantum'), T('Ավելի շատ RAM', 'More RAM'), T('FCFS-ով', 'With FCFS')],
    T('Այսպես երկար սպասող process-ը վերջապես կստանա CPU։', 'That way a process that waits long eventually gets the CPU.'));
  m('d9', 'sched', T('Ո՞ր algorithm-ն է preemptive։', 'Which algorithm is preemptive?'), ['Round Robin', 'FCFS', 'SJF (non-preemptive)', T('Ոչ մեկը', 'None of them')],
    T('Round Robin-ը ընդհատում է process-ը quantum-ի ավարտին։', 'Round Robin interrupts a process when its quantum ends.'));
  m('d10', 'sched', T('Ի՞նչ է response time-ը։', 'What is response time?'),
    [T('Ժամանակը arrival-ից մինչև առաջին անգամ CPU ստանալը', 'The time from arrival until the process first gets the CPU'), T('Ժամանակը arrival-ից մինչև ավարտը', 'The time from arrival to completion'), T('CPU-ի ընդհանուր աշխատաժամանակը', 'The total CPU time'), T('Մեկ context switch-ի ժամանակը', 'The time of one context switch')],
    T('Interactive համակարգերի համար response time-ը ամենակարևորն է։', 'For interactive systems response time matters most.'));

  // Memory and paging
  m('mm1', 'mem', T('Ի՞նչ է անում MMU-ն։', 'What does the MMU do?'),
    [T('Logical address-ը թարգմանում է physical address-ի', 'Translates logical addresses into physical ones'), T('Պահում է file-երը', 'Stores files'), T('Կառավարում է network-ը', 'Manages the network'), T('Ընտրում է հաջորդ process-ը', 'Picks the next process')],
    T('Process-ը տեսնում է միայն logical (virtual) address-ներ։', 'A process sees only logical (virtual) addresses.'));
  m('mm2', 'mem', T('Paging-ը վերացնում է…', 'Paging removes…'), ['External fragmentation', 'Internal fragmentation', 'Page faults', 'Thrashing'],
    T('Ցանկացած ազատ frame կարող է վերցնել ցանկացած page։ Internal fragmentation-ը մնում է վերջին page-ում։', 'Any free frame can take any page. Internal fragmentation remains in the last page.'));
  m('mm3', 'mem', T('Page-ի չափը 4 KB (4096 B) է։ Քանի՞ bit է պետք offset-ի համար։', 'The page size is 4 KB (4096 B). How many bits does the offset need?'), ['12', '10', '4', '4096'],
    T('2¹² = 4096։', '2¹² = 4096.'));
  m('mm4', 'mem', T('Ի՞նչ է TLB-ն։', 'What is the TLB?'),
    [T('Page table-ի գրառումների արագ cache', 'A fast cache of page-table entries'), T('Disk-ի մաս', 'A part of the disk'), T('Process-ների ցուցակ', 'A list of processes'), T('Page replacement algorithm', 'A page replacement algorithm')],
    T('TLB hit-ի դեպքում page table-ին դիմելու կարիք չկա։', 'On a TLB hit the page table need not be read.'));
  m('mm5', 'mem', T('Որտե՞ղ է առաջանում internal fragmentation-ը paging-ում։', 'Where does internal fragmentation appear in paging?'),
    [T('Process-ի վերջին page-ի չօգտագործված մասում', 'In the unused part of a process’s last page'), T('Frame-երի միջև', 'Between frames'), T('TLB-ում', 'In the TLB'), T('Disk-ի վրա', 'On the disk')],
    T('Օր.՝ 4100 B process-ը 4096 B page-երով զբաղեցնում է 2 page, և երկրորդում 4092 B դատարկ է։', 'E.g. a 4100 B process with 4096 B pages takes 2 pages and 4092 B of the second are wasted.'));
  m('mm6', 'mem', T('Page-ի չափը 1024 B է։ Logical address 3500-ի page number-ը՝', 'The page size is 1024 B. The page number of logical address 3500 is'), ['3', '2', '4', '428'],
    T('3500 ÷ 1024 = 3 (offset = 3500 − 3072 = 428)։', '3500 ÷ 1024 = 3 (offset = 3500 − 3072 = 428).'));

  // Virtual memory
  m('v1', 'vm', T('Ի՞նչ է page fault-ը։', 'What is a page fault?'),
    [T('Պետք եղած page-ը RAM-ում չէ, OS-ը բեռնում է այն disk-ից', 'The needed page is not in RAM, so the OS loads it from disk'), T('Program-ի syntax error', 'A syntax error in a program'), T('Disk-ի վնասված sector', 'A damaged disk sector'), T('TLB hit', 'A TLB hit')],
    T('Page fault-ը սխալ չէ. այն demand paging-ի սովորական մաս է։', 'A page fault is not a bug; it is a normal part of demand paging.'));
  m('v2', 'vm', T('Ո՞ր algorithm-ում կարող է Belady’s anomaly լինել (ավելի շատ frame → ավելի շատ fault)։', 'Which algorithm can show Belady’s anomaly (more frames → more faults)?'), ['FIFO', 'LRU', 'OPT', T('Բոլորում', 'All of them')],
    T('«1 2 3 4 1 2 5 1 2 3 4 5»՝ FIFO 3 frame = 9 fault, 4 frame = 10 fault։', '“1 2 3 4 1 2 5 1 2 3 4 5”: FIFO with 3 frames = 9 faults, with 4 frames = 10.'));
  m('v3', 'vm', T('Ո՞ր page-ն է փոխարինում OPT algorithm-ը։', 'Which page does the OPT algorithm replace?'),
    [T('Որը ամենաուշն է պետք գալու ապագայում', 'The one that will not be used for the longest time'), T('Որը ամենավաղուց չի օգտագործվել', 'The one unused for the longest time'), T('Որը առաջինն է բեռնվել', 'The one loaded first'), T('Պատահական page', 'A random page')],
    T('Երկրորդը LRU-ն է, երրորդը՝ FIFO-ն։', 'The second is LRU, the third FIFO.'));
  m('v4', 'vm', T('Ո՞ր page-ն է փոխարինում LRU-ն։', 'Which page does LRU replace?'),
    [T('Որը ամենավաղուց չի օգտագործվել', 'The one unused for the longest time'), T('Որը ամենաուշն է պետք գալու', 'The one needed latest in the future'), T('Որը առաջինն է բեռնվել', 'The one loaded first'), T('Ամենամեծ համարով page-ը', 'The page with the highest number')],
    T('LRU = Least Recently Used։', 'LRU = Least Recently Used.'));
  m('v5', 'vm', T('Ի՞նչ է thrashing-ը։', 'What is thrashing?'),
    [T('Process-ները ավելի շատ page են փոխանակում, քան աշխատում', 'Processes spend more time swapping pages than working'), T('CPU-ի գերտաքացում', 'The CPU overheating'), T('Շատ արագ program', 'A very fast program'), T('Disk-ի ձևաչափում', 'Formatting the disk')],
    T('Լուծումը՝ ավելի քիչ process միաժամանակ կամ ավելի շատ RAM։', 'The fix: fewer processes at once or more RAM.'));
  m('v6', 'vm', T('Ի՞նչ է թույլ տալիս virtual memory-ն։', 'What does virtual memory allow?'),
    [T('Գործարկել RAM-ից մեծ program-ներ', 'Running programs larger than RAM'), T('Արագացնել disk-ը', 'Making the disk faster'), T('Աշխատել առանց CPU-ի', 'Working without a CPU'), T('Ջնջել file-երը', 'Deleting files')],
    T('Միայն պետք եղած page-երն են RAM-ում, մնացածը՝ disk-ի վրա (swap)։', 'Only the needed pages are in RAM; the rest stay on disk (swap).'));
  m('v7', 'vm', T('Ինչո՞ւ OPT-ը չի օգտագործվում իրական OS-երում։', 'Why is OPT not used in real operating systems?'),
    [T('Պետք է իմանալ ապագա հղումները. այն օգտագործվում է որպես չափանիշ', 'It needs the future references; it is used as a benchmark'), T('Այն ամենադանդաղն է', 'It is the slowest'), T('Այն ունի Belady’s anomaly', 'It has Belady’s anomaly'), T('Այն աշխատում է միայն 3 frame-ով', 'It works only with 3 frames')],
    T('OPT-ը տալիս է fault-երի նվազագույն քանակը, և մյուսներին համեմատում են նրա հետ։', 'OPT gives the fewest faults, and the others are compared with it.'));
  m('v8', 'vm', T('Program-ի 50%-ը serial է։ Ո՞րն է առավելագույն speedup-ը անվերջ core-երով (Amdahl’s law)։', 'Half of a program is serial. What is the maximum speedup with unlimited cores (Amdahl’s law)?'), ['2', '50', '∞', '1'],
    T('Speedup ≤ 1 / S = 1 / 0.5 = 2։', 'Speedup ≤ 1 / S = 1 / 0.5 = 2.'));

  /* ---------- short answers: s(id, topic, question, accepted answers, why, opts) ---------- */
  const SHORT = [];
  const s = (id, topic, q, accept, why, o) => SHORT.push(Object.assign({ id, topic, q, accept, why }, o || {}));
  s('sa1', 'perm', T('Գրեք `rwxr-x---`-ը թվով (octal)։', 'Write `rwxr-x---` as an octal number.'), [750], T('7 = rwx, 5 = r-x, 0 = ---։', '7 = rwx, 5 = r-x, 0 = ---.'), { mono: true });
  s('sa2', 'perm', T('Գրեք 644-ը տառերով (9 նիշ)։', 'Write 644 in letters (9 characters).'), ['rw-r--r--', '-rw-r--r--'], T('6 = rw-, 4 = r--։', '6 = rw-, 4 = r--.'), { mono: true });
  s('sa3', 'perm', T('Գրեք 640-ը տառերով (9 նիշ)։', 'Write 640 in letters (9 characters).'), ['rw-r-----', '-rw-r-----'], T('6 = rw-, 4 = r--, 0 = ---։', '6 = rw-, 4 = r--, 0 = ---.'), { mono: true });
  s('sa4', 'perm', T('Գրեք `rw-------`-ը թվով։', 'Write `rw-------` as a number.'), [600], T('Միայն owner-ը կարող է կարդալ և գրել։', 'Only the owner can read and write.'), { mono: true });
  s('sa5', 'perm', T('Գրեք 775-ը տառերով (9 նիշ)։', 'Write 775 in letters (9 characters).'), ['rwxrwxr-x', '-rwxrwxr-x'], T('7 = rwx, 5 = r-x։', '7 = rwx, 5 = r-x.'), { mono: true });
  s('sa6', 'perm', T('umask-ը 027 է։ Ի՞նչ mode (թվով) կունենա նոր file-ը։', 'The umask is 027. What mode (as a number) does a new file get?'), [640], T('666 − 027 → 640 (file-երը x չեն ստանում)։', '666 − 027 → 640 (files never get x).'), { mono: true });
  s('sa7', 'perm', T('umask-ը 077 է։ Ի՞նչ mode (թվով) կունենա նոր directory-ն։', 'The umask is 077. What mode (as a number) does a new directory get?'), [700], T('777 − 077 = 700։', '777 − 077 = 700.'), { mono: true });
  s('sa8', 'cmd', T('Մեկ command-ով ստեղծեք `a/b/c` directory-ները (parent-ները դեռ չկան)։', 'Create the directories `a/b/c` with one command (the parents do not exist yet).'), ['mkdir -p a/b/c', 'mkdir -p ./a/b/c', 'mkdir --parents a/b/c'], T('`-p`-ն ստեղծում է բացակայող parent-ները։', '`-p` creates the missing parents.'), { mono: true });
  s('sa9', 'perm', T('Symbolic mode-ով owner-ին տվեք execute իրավունք `script.sh`-ի վրա։', 'Give the owner execute permission on `script.sh` using symbolic mode.'), ['chmod u+x script.sh'], T('u = owner, + = ավելացնել, x = execute։', 'u = owner, + = add, x = execute.'), { mono: true });
  s('sa10', 'users', T('Ավելացրեք alice-ին developers group-ին՝ առանց մյուս group-երից հեռացնելու (usermod)։', 'Add alice to the developers group without removing her other groups (usermod).'), ['usermod -aG developers alice', 'usermod -a -G developers alice', 'usermod -Ga developers alice', 'gpasswd -a alice developers', 'adduser alice developers'], T('Առանց `-a`-ի `-G`-ն կփոխարինի բոլոր group-երը։', 'Without `-a`, `-G` replaces all of her groups.'), { mono: true });
  s('sa11', 'users', T('Ո՞ր file-ում են account-ները (name, UID, home, shell)։ Գրեք ամբողջական path-ը։', 'Which file holds the accounts (name, UID, home, shell)? Write the full path.'), ['/etc/passwd'], T('Hash-երը /etc/shadow-ում են, group-երը՝ /etc/group-ում։', 'Hashes are in /etc/shadow, groups in /etc/group.'), { mono: true });
  s('sa12', 'perm', T('Մեկ command-ով `file.txt`-ի owner-ը դարձրեք bob, իսկ group-ը՝ dev։', 'With one command make bob the owner and dev the group of `file.txt`.'), ['chown bob:dev file.txt', 'chown bob.dev file.txt'], T('chown USER:GROUP FILE։', 'chown USER:GROUP FILE.'), { mono: true });
  s('sa13', 'fs', T('Ո՞ր `ls` option-ն է ցույց տալիս inode-ի համարները։ Գրեք ամբողջ command-ը։', 'Which `ls` option shows inode numbers? Write the whole command.'), ['ls -i', 'ls -li', 'ls -il', 'ls -l -i', 'ls -i -l'], T('Inode-ի համարը ցույց է տրվում անվան կողքին։', 'The inode number is shown next to the name.'), { mono: true });
  s('sa14', 'perm', T('Symbolic mode-ով others-ին տվեք ճիշտ միայն read `file`-ի վրա (owner-ը և group-ը չփոխել)։', 'Using symbolic mode, give others exactly read only on `file` (leave owner and group alone).'), ['chmod o=r file'], T('`=`-ը սահմանում է ճշգրիտ, ուստի w-ն և x-ը կհանվեն։', '`=` sets exactly, so w and x are removed.'), { mono: true });
  s('sa15', 'perm', T('`chmod 4755 prog`-ից հետո ինչպե՞ս կերևա mode-ը `ls -l`-ում (10 նիշ)։', 'After `chmod 4755 prog`, how does the mode look in `ls -l` (10 characters)?'), ['-rwsr-xr-x'], T('4 = setuid. owner-ի x-ի տեղում `s`։', '4 = setuid: an `s` in place of the owner’s x.'), { mono: true });
  s('sa16', 'fork', T('Քանի՞ process կլինի 3 անընդմեջ `fork()`-ից հետո (սկզբնականի հետ)։', 'How many processes are there after 3 `fork()` calls in a row (original included)?'), [8], T('2³ = 8։', '2³ = 8.'));
  s('sa17', 'fork', T('Քանի՞ տող կտպվի։', 'How many lines are printed?'), [4], T('2 fork() → 4 process, ամեն մեկը տպում է մեկ անգամ։', '2 fork() → 4 processes, each prints once.'), { code: 'fork();\nfork();\nprintf("ACT\\n");', lang: 'c' });
  s('sa18', 'fork', T('Ի՞նչ արժեք է վերադարձնում `fork()`-ը child process-ում։', 'What value does `fork()` return in the child process?'), [0], T('Parent-ում՝ child-ի PID-ը։', 'In the parent it is the child’s PID.'));
  s('sa19', 'mem', T('Page-ի չափը 1024 B է։ Ո՞րն է logical address 3500-ի page number-ը։', 'The page size is 1024 B. What is the page number of logical address 3500?'), [3], T('⌊3500 / 1024⌋ = 3։', '⌊3500 / 1024⌋ = 3.'));
  s('sa20', 'mem', T('Page-ի չափը 4096 B է։ Քանի՞ bit է offset-ը։', 'The page size is 4096 B. How many bits is the offset?'), [12], T('2¹² = 4096։', '2¹² = 4096.'));
  s('sa21', 'thread', T('Program-ի 25%-ը serial է։ Speedup-ը 4 core-ով (Amdahl, 2 նիշ ստորակետից հետո)։', 'A program is 25% serial. What is the speedup on 4 cores (Amdahl, 2 decimals)?'), [2.29], T('1 / (0.25 + 0.75 / 4) = 1 / 0.4375 ≈ 2.29։', '1 / (0.25 + 0.75 / 4) = 1 / 0.4375 ≈ 2.29.'), { tol: 0.01 });
  s('sa22', 'mem', T('TLB hit ratio = 0.9, TLB = 10 ns, memory = 100 ns։ Effective access time (ns)։', 'TLB hit ratio = 0.9, TLB = 10 ns, memory = 100 ns. Effective access time (ns)?'), [120], T('0.9 × (10 + 100) + 0.1 × (10 + 200) = 99 + 21 = 120 ns։', '0.9 × (10 + 100) + 0.1 × (10 + 200) = 99 + 21 = 120 ns.'), { unit: 'ns', tol: 0.01 });
  s('sa23', 'users', T('Ո՞ր command-ն է ցույց տալիս alice-ի UID-ը, GID-ը և group-երը։', 'Which command shows alice’s UID, GID and groups?'), ['id alice'], T('`groups alice`-ը ցույց է տալիս միայն group-ների անունները։', '`groups alice` shows only the group names.'), { mono: true });
  s('sa24', 'users', T('Ջնջեք alice user-ին իր home directory-ի հետ միասին։', 'Delete the user alice together with her home directory.'), ['userdel -r alice', 'userdel --remove alice', 'deluser --remove-home alice'], T('Առանց `-r`-ի home directory-ն կմնա։', 'Without `-r` the home directory stays.'), { mono: true });
  s('sa25', 'sched', T('P1-ը եկել է 2-ին, burst-ը 5 է, ավարտվել է 12-ին։ Ո՞րն է նրա waiting time-ը։', 'P1 arrived at 2, has burst 5 and completed at 12. What is its waiting time?'), [5], T('TAT = 12 − 2 = 10, WT = 10 − 5 = 5։', 'TAT = 12 − 2 = 10, WT = 10 − 5 = 5.'));

  /* ---------- problems with several numeric parts ---------- */
  const part = (hy, en, accept, tol, unit) => ({ label: T(hy, en), accept: [accept], tol: tol == null ? 0.01 : tol, unit });
  const table = rows => 'Process  Arrival  Burst\n' + rows.map(r => `${r[0].padEnd(9)}${String(r[1]).padEnd(9)}${r[2]}`).join('\n');
  const RRNOTE = T('Round Robin-ում նոր եկած process-ը հերթ է մտնում ընդհատված process-ից առաջ։', 'In Round Robin a newly arrived process joins the queue before the preempted one.');
  const PROB = [
    { id: 'pr1', topic: 'sched', q: T('Հաշվեք FCFS-ի և SJF-ի (non-preemptive) միջին waiting time-ը և միջին turnaround time-ը։', 'Compute the average waiting time and average turnaround time for FCFS and SJF (non-preemptive).'),
      code: table([['P1', 0, 8], ['P2', 1, 4], ['P3', 2, 9], ['P4', 3, 5]]),
      parts: [part('FCFS՝ միջին WT', 'FCFS: average WT', 8.75), part('FCFS՝ միջին TAT', 'FCFS: average TAT', 15.25), part('SJF՝ միջին WT', 'SJF: average WT', 7.75), part('SJF՝ միջին TAT', 'SJF: average TAT', 14.25)],
      solution: 'FCFS:  P1 0–8 | P2 8–12 | P3 12–21 | P4 21–26\n  TAT = 8, 11, 19, 23 → 15.25   WT = 0, 7, 10, 18 → 8.75\nSJF:   P1 0–8 | P2 8–12 | P4 12–17 | P3 17–26\n  TAT = 8, 11, 24, 14 → 14.25   WT = 0, 7, 15, 9 → 7.75' },
    { id: 'pr2', topic: 'sched', q: T('Նույն process-ների համար հաշվեք SRTF-ի և Round Robin-ի (q = 4) միջին WT-ն և TAT-ը։', 'For the same processes compute the average WT and TAT for SRTF and Round Robin (q = 4).'),
      code: table([['P1', 0, 8], ['P2', 1, 4], ['P3', 2, 9], ['P4', 3, 5]]), note: RRNOTE,
      parts: [part('SRTF՝ միջին WT', 'SRTF: average WT', 6.5), part('SRTF՝ միջին TAT', 'SRTF: average TAT', 13), part('RR q=4՝ միջին WT', 'RR q=4: average WT', 11.75), part('RR q=4՝ միջին TAT', 'RR q=4: average TAT', 18.25)],
      solution: 'SRTF:  P1 0–1 | P2 1–5 | P4 5–10 | P1 10–17 | P3 17–26\n  completion P1 17, P2 5, P3 26, P4 10 → TAT 17, 4, 24, 7 = 13.0   WT 9, 0, 15, 2 = 6.5\nRR q=4: P1 0–4 | P2 4–8 | P3 8–12 | P4 12–16 | P1 16–20 | P3 20–24 | P4 24–25 | P3 25–26\n  completion P1 20, P2 8, P3 26, P4 25 → TAT 20, 7, 24, 22 = 18.25   WT 12, 3, 15, 17 = 11.75' },
    { id: 'pr3', topic: 'sched', q: T('Հաշվեք միջին waiting time-ը չորս algorithm-ների համար։', 'Compute the average waiting time for the four algorithms.'),
      code: table([['P1', 0, 5], ['P2', 1, 3], ['P3', 2, 8], ['P4', 3, 6]]), note: RRNOTE,
      parts: [part('FCFS', 'FCFS', 5.75), part('SJF (non-preemptive)', 'SJF (non-preemptive)', 5.25), part('SRTF', 'SRTF', 5), part('Round Robin, q = 2', 'Round Robin, q = 2', 9.75)],
      solution: 'FCFS: P1 0–5 | P2 5–8 | P3 8–16 | P4 16–22 → WT 0, 4, 6, 13 = 5.75\nSJF:  P1 0–5 | P2 5–8 | P4 8–14 | P3 14–22 → WT 0, 4, 12, 5 = 5.25\nSRTF: P1 0–1 | P2 1–4 | P1 4–8 | P4 8–14 | P3 14–22 → WT 3, 0, 12, 5 = 5.0\nRR2:  P1 0–2 | P2 2–4 | P3 4–6 | P1 6–8 | P4 8–10 | P2 10–11 | P3 11–13 | P1 13–14 | P4 14–16 | P3 16–18 | P4 18–20 | P3 20–22\n      completion 14, 11, 22, 20 → WT 9, 7, 12, 11 = 9.75' },
    { id: 'pr4', topic: 'sched', q: T('Հաշվեք FCFS-ի և SRTF-ի միջին WT-ն և TAT-ը։', 'Compute the average WT and TAT for FCFS and SRTF.'),
      code: table([['P1', 0, 7], ['P2', 2, 4], ['P3', 4, 1], ['P4', 5, 4]]),
      parts: [part('FCFS՝ միջին WT', 'FCFS: average WT', 4.75), part('FCFS՝ միջին TAT', 'FCFS: average TAT', 8.75), part('SRTF՝ միջին WT', 'SRTF: average WT', 3), part('SRTF՝ միջին TAT', 'SRTF: average TAT', 7)],
      solution: 'FCFS: P1 0–7 | P2 7–11 | P3 11–12 | P4 12–16 → TAT 7, 9, 8, 11 = 8.75   WT 0, 5, 7, 7 = 4.75\nSRTF: P1 0–2 | P2 2–4 | P3 4–5 | P2 5–7 | P4 7–11 | P1 11–16\n      completion 16, 7, 5, 11 → TAT 16, 5, 1, 6 = 7.0   WT 9, 1, 0, 2 = 3.0' },
    { id: 'pr5', topic: 'sched', q: T('Հաշվեք SJF-ի և Round Robin-ի (q = 2) միջին WT-ն և TAT-ը։', 'Compute the average WT and TAT for SJF and Round Robin (q = 2).'),
      code: table([['P1', 0, 3], ['P2', 1, 6], ['P3', 3, 1], ['P4', 4, 4]]), note: RRNOTE,
      parts: [part('SJF՝ միջին WT', 'SJF: average WT', 1.75), part('SJF՝ միջին TAT', 'SJF: average TAT', 5.25), part('RR q=2՝ միջին WT', 'RR q=2: average WT', 3.75), part('RR q=2՝ միջին TAT', 'RR q=2: average TAT', 7.25)],
      solution: 'SJF:  P1 0–3 | P3 3–4 | P4 4–8 | P2 8–14 → TAT 3, 13, 1, 4 = 5.25   WT 0, 7, 0, 0 = 1.75\nRR2:  P1 0–2 | P2 2–4 | P1 4–5 | P3 5–6 | P4 6–8 | P2 8–10 | P4 10–12 | P2 12–14\n      completion 5, 14, 6, 12 → TAT 5, 13, 3, 8 = 7.25   WT 2, 7, 2, 4 = 3.75' },
    { id: 'pr6', topic: 'sched', q: T('SRTF և Round Robin (q = 4)։ Հաշվեք պահանջվող արժեքները։', 'SRTF and Round Robin (q = 4). Compute the values asked.'),
      code: table([['P1', 0, 10], ['P2', 1, 2], ['P3', 2, 6], ['P4', 4, 3]]), note: RRNOTE,
      parts: [part('SRTF՝ միջին WT', 'SRTF: average WT', 3.75), part('SRTF՝ միջին TAT', 'SRTF: average TAT', 9), part('SRTF՝ P1-ի completion time', 'SRTF: completion time of P1', 21, 0), part('RR q=4՝ միջին WT', 'RR q=4: average WT', 7.75)],
      solution: 'SRTF: P1 0–1 | P2 1–3 | P3 3–4 | P4 4–7 | P3 7–12 | P1 12–21\n      completion 21, 3, 12, 7 → TAT 21, 2, 10, 3 = 9.0   WT 11, 0, 4, 0 = 3.75\nRR4:  P1 0–4 | P2 4–6 | P3 6–10 | P4 10–13 | P1 13–17 | P3 17–19 | P1 19–21\n      completion 21, 6, 19, 13 → WT 11, 3, 11, 6 = 7.75' },
    { id: 'pr7', topic: 'vm', q: T('Reference string, 3 frame (սկզբում դատարկ)։ Քանի՞ page fault կլինի յուրաքանչյուր algorithm-ում։', 'Reference string, 3 frames (empty at the start). How many page faults does each algorithm give?'),
      code: '7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1',
      parts: [part('FIFO', 'FIFO', 15, 0), part('LRU', 'LRU', 12, 0), part('OPT', 'OPT', 9, 0)],
      solution: 'FIFO = 15, LRU = 12, OPT = 9.\nOPT ≤ LRU here, and OPT is always the minimum.' },
    { id: 'pr8', topic: 'vm', q: T('Belady’s anomaly։ Հաշվեք page fault-երը (frame-երը սկզբում դատարկ են)։', 'Belady’s anomaly. Count the page faults (frames start empty).'),
      code: '1 2 3 4 1 2 5 1 2 3 4 5',
      parts: [part('FIFO, 3 frame', 'FIFO, 3 frames', 9, 0), part('FIFO, 4 frame', 'FIFO, 4 frames', 10, 0), part('LRU, 3 frame', 'LRU, 3 frames', 10, 0), part('OPT, 3 frame', 'OPT, 3 frames', 7, 0)],
      solution: 'FIFO: 3 frames → 9 faults, 4 frames → 10 faults (more frames, more faults: Belady’s anomaly).\nLRU 3 frames → 10.  OPT 3 frames → 7.' },
    { id: 'pr9', topic: 'vm', q: T('Reference string, 3 frame։ Քանի՞ page fault։', 'Reference string, 3 frames. How many page faults?'),
      code: '2 3 2 1 5 2 4 5 3 2 5 2',
      parts: [part('FIFO', 'FIFO', 9, 0), part('LRU', 'LRU', 7, 0), part('OPT', 'OPT', 6, 0)],
      solution: 'FIFO = 9, LRU = 7, OPT = 6.' },
    { id: 'pr10', topic: 'mem', q: T('Page-ի չափը 1024 B է։ Page table-ում page 3 → frame 7, page 2 → frame 5։ Թարգմանեք logical address-ները։', 'The page size is 1024 B. In the page table page 3 → frame 7 and page 2 → frame 5. Translate the logical addresses.'),
      parts: [part('3500՝ page number', '3500: page number', 3, 0), part('3500՝ offset', '3500: offset', 428, 0), part('3500՝ physical address', '3500: physical address', 7596, 0), part('2100՝ page number', '2100: page number', 2, 0), part('2100՝ offset', '2100: offset', 52, 0), part('2100՝ physical address', '2100: physical address', 5172, 0)],
      solution: 'page = ⌊addr / 1024⌋, offset = addr mod 1024, physical = frame × 1024 + offset\n3500 → page 3, offset 428 → 7 × 1024 + 428 = 7596\n2100 → page 2, offset 52  → 5 × 1024 + 52  = 5172' },
    { id: 'pr11', topic: 'mem', q: T('Page-ի չափը 4096 B է։ Page 4 → frame 9, page 3 → frame 2։ Թարգմանեք logical address-ները։', 'The page size is 4096 B. Page 4 → frame 9 and page 3 → frame 2. Translate the logical addresses.'),
      parts: [part('20000՝ page number', '20000: page number', 4, 0), part('20000՝ offset', '20000: offset', 3616, 0), part('20000՝ physical address', '20000: physical address', 40480, 0), part('12345՝ page number', '12345: page number', 3, 0), part('12345՝ offset', '12345: offset', 57, 0), part('12345՝ physical address', '12345: physical address', 8249, 0)],
      solution: '20000 → page 4 (4 × 4096 = 16384), offset 3616 → 9 × 4096 + 3616 = 40480\n12345 → page 3 (3 × 4096 = 12288), offset 57 → 2 × 4096 + 57 = 8249' },
    { id: 'pr12', topic: 'thread', q: T('Amdahl’s law. Speedup = 1 / (S + (1 − S) / N)։ Հաշվեք (2 նիշ ստորակետից հետո)։', 'Amdahl’s law: Speedup = 1 / (S + (1 − S) / N). Compute (2 decimals).'),
      parts: [part('S = 0.25, N = 4՝ speedup', 'S = 0.25, N = 4: speedup', 2.29), part('S = 0.25՝ սահմանը, երբ N → ∞', 'S = 0.25: the limit as N → ∞', 4), part('S = 0.1, N = 8՝ speedup', 'S = 0.1, N = 8: speedup', 4.71), part('S = 0.1՝ սահմանը, երբ N → ∞', 'S = 0.1: the limit as N → ∞', 10)],
      solution: 'S = 0.25, N = 4: 1 / (0.25 + 0.1875) = 2.29; limit 1 / 0.25 = 4\nS = 0.1,  N = 8: 1 / (0.1 + 0.1125) = 4.71; limit 1 / 0.1 = 10' },
    { id: 'pr13', topic: 'mem', q: T('Effective access time։ TLB lookup-ը և memory access-ը տրված են ns-ով։ TLB miss-ի դեպքում պետք է 2 memory access։', 'Effective access time. TLB lookup and memory access are in ns. A TLB miss needs 2 memory accesses.'),
      parts: [part('hit 0.9, TLB 10, memory 100', 'hit 0.9, TLB 10, memory 100', 120, 0.01, 'ns'), part('hit 0.8, TLB 20, memory 100', 'hit 0.8, TLB 20, memory 100', 140, 0.01, 'ns'), part('hit 0.75, TLB 10, memory 80', 'hit 0.75, TLB 10, memory 80', 110, 0.01, 'ns')],
      solution: 'EAT = h × (TLB + mem) + (1 − h) × (TLB + 2 × mem)\n0.9 × 110 + 0.1 × 210 = 120\n0.8 × 120 + 0.2 × 220 = 140\n0.75 × 90 + 0.25 × 170 = 110' },
    { id: 'pr14', topic: 'perm', q: T('Գրեք նոր file-երի և directory-ների mode-ը (թվով) տրված umask-ով։', 'Write the mode (as a number) of new files and directories for each umask.'),
      parts: [part('umask 027՝ file', 'umask 027: file', 640, 0), part('umask 027՝ directory', 'umask 027: directory', 750, 0), part('umask 002՝ file', 'umask 002: file', 664, 0), part('umask 002՝ directory', 'umask 002: directory', 775, 0)],
      solution: 'file = 666 minus umask, directory = 777 minus umask\n027 → 640 / 750\n002 → 664 / 775 (a team umask: new files are group-writable)' },
    { id: 'pr15', topic: 'fork', q: T('Քանի՞ process կլինի ընդհանուր (սկզբնականի հետ) ամեն code-ից հետո։', 'How many processes are there in total (original included) after each piece of code?'),
      code: '(a) fork(); fork(); fork();\n(b) fork(); fork(); printf("hi\\n");   ← how many "hi"?\n(c) fork() && fork();\n(d) fork(); if (fork() == 0) fork();',
      parts: [part('(a) process-ներ', '(a) processes', 8, 0), part('(b) «hi»-ի քանակը', '(b) number of “hi”', 4, 0), part('(c) process-ներ', '(c) processes', 3, 0), part('(d) process-ներ', '(d) processes', 6, 0)],
      solution: '(a) 2³ = 8\n(b) 2² = 4 processes, each prints once → 4\n(c) the child gets 0 from the first fork, so && stops; only the parent forks again → 3\n(d) 2 after the first fork; each forks again (4); the 2 new children fork once more → 6' }
  ];
  PROB.forEach(p => { if (p.note) p.q = T(p.q.hy + ' ' + p.note.hy, p.q.en + ' ' + p.note.en); });

  /* ---------- terminal tasks (checked automatically by js/terminal.js) ---------- */
  const TERM = [
    { id: 'tm1', topic: 'cmd', q: T('College directory-ի կառուցվածք։ Կատարեք քայլերը terminal-ում։', 'A College folder. Do the steps in the terminal.'),
      steps: [
        T('Home directory-ում ստեղծեք `College`-ը՝ `ComputerScience`, `OperatingSystems`, `Mathematics`, `Archive` ենթա-directory-ներով (կարող եք `mkdir -p College/{A,B}`)։', 'In your home create `College` with the subdirectories `ComputerScience`, `OperatingSystems`, `Mathematics` and `Archive` (`mkdir -p College/{A,B}` works).'),
        T('Ստեղծեք `algorithms.txt` և `programming.txt` ComputerScience-ում, `linux.txt` OperatingSystems-ում, `algebra.txt` Mathematics-ում։', 'Create `algorithms.txt` and `programming.txt` in ComputerScience, `linux.txt` in OperatingSystems and `algebra.txt` in Mathematics.'),
        T('`linux.txt`-ում գրեք՝ `Linux is an open-source operating system.`', 'Write `Linux is an open-source operating system.` into `linux.txt`.'),
        T('Պատճենեք `algorithms.txt`-ը OperatingSystems; `programming.txt`-ը տեղափոխեք Mathematics և վերանվանեք `coding.txt`։', 'Copy `algorithms.txt` into OperatingSystems; move `programming.txt` into Mathematics and rename it `coding.txt`.'),
        T('Archive-ում պահեք `linux.txt`-ի պատճենը `linux_backup.txt` անունով։', 'Keep a copy of `linux.txt` in Archive named `linux_backup.txt`.')],
      setup: {},
      checks: [{ k: 'dir', p: '~/College/Archive' }, { k: 'file', p: '~/College/ComputerScience/algorithms.txt' }, { k: 'file', p: '~/College/OperatingSystems/algorithms.txt' }, { k: 'has', p: '~/College/OperatingSystems/linux.txt', s: 'open-source operating system' },
        { k: 'file', p: '~/College/Mathematics/algebra.txt' }, { k: 'file', p: '~/College/Mathematics/coding.txt' }, { k: 'absent', p: '~/College/ComputerScience/programming.txt' }, { k: 'has', p: '~/College/Archive/linux_backup.txt', s: 'Linux is an open-source' }],
      solution: 'mkdir -p College/{ComputerScience,OperatingSystems,Mathematics,Archive}\ncd College\ntouch ComputerScience/algorithms.txt ComputerScience/programming.txt OperatingSystems/linux.txt Mathematics/algebra.txt\necho "Linux is an open-source operating system." > OperatingSystems/linux.txt\ncp ComputerScience/algorithms.txt OperatingSystems/\nmv ComputerScience/programming.txt Mathematics/coding.txt\ncp OperatingSystems/linux.txt Archive/linux_backup.txt' },
    { id: 'tm2', topic: 'cmd', q: T('Դասավորեք downloads directory-ն։', 'Tidy up the downloads directory.'),
      steps: [
        T('`~/downloads`-ում ստեղծեք `docs`, `images`, `music` directory-ները։', 'In `~/downloads` create the directories `docs`, `images` and `music`.'),
        T('Բոլոր `.jpg` file-երը տեղափոխեք `images`, `.mp3`-ը՝ `music`, `.txt` և `.pdf` file-երը՝ `docs` (օգտագործեք `*`)։', 'Move every `.jpg` file into `images`, the `.mp3` into `music`, and the `.txt` and `.pdf` files into `docs` (use `*`).'),
        T('Ջնջեք `~/downloads/tmp` directory-ն իր պարունակությամբ։', 'Delete the `~/downloads/tmp` directory with everything inside.')],
      setup: { fs: [{ f: '~/downloads/report.pdf' }, { f: '~/downloads/photo1.jpg' }, { f: '~/downloads/photo2.jpg' }, { f: '~/downloads/photo3.jpg' }, { f: '~/downloads/notes.txt', text: 'buy milk' }, { f: '~/downloads/todo.txt' }, { f: '~/downloads/song.mp3' }, { f: '~/downloads/tmp/cache1' }, { f: '~/downloads/tmp/cache2' }] },
      checks: [{ k: 'count', p: '~/downloads/images', glob: '*.jpg', n: 3 }, { k: 'file', p: '~/downloads/music/song.mp3' }, { k: 'count', p: '~/downloads/docs', glob: '*', n: 3 }, { k: 'has', p: '~/downloads/docs/notes.txt', s: 'buy milk' }, { k: 'count', p: '~/downloads', glob: '*.*', n: 0 }, { k: 'absent', p: '~/downloads/tmp' }],
      solution: 'cd ~/downloads\nmkdir docs images music\nmv *.jpg images/\nmv *.mp3 music/\nmv *.txt *.pdf docs/\nrm -r tmp' },
    { id: 'tm3', topic: 'perm', q: T('Permission-ների լաբորատորիա։ Սահմանեք mode-երը `~/lab`-ում։', 'Permissions lab. Set the modes in `~/lab`.'),
      steps: [
        T('`script.sh`. owner-ը՝ rwx, group-ը՝ r-x, others-ը՝ ոչինչ։', '`script.sh`: owner rwx, group r-x, others nothing.'),
        T('`secret.txt`. միայն owner-ը կարող է կարդալ և գրել։', '`secret.txt`: only the owner may read and write.'),
        T('`notes.txt`. բոլորը կարող են կարդալ, միայն owner-ը՝ գրել։', '`notes.txt`: everyone may read; only the owner may write.'),
        T('`shared` directory. owner-ը և group-ը՝ ամբողջ մուտք, others-ը՝ ոչինչ։', '`shared` directory: owner and group get full access, others nothing.'),
        T('Ստուգեք `ls -l`-ով։', 'Check with `ls -l`.')],
      setup: { fs: [{ f: '~/lab/script.sh', mode: '644', text: 'echo hello' }, { f: '~/lab/secret.txt', mode: '644' }, { f: '~/lab/notes.txt', mode: '600' }, { d: '~/lab/shared', mode: '755' }] },
      checks: [{ k: 'mode', p: '~/lab/script.sh', m: '750' }, { k: 'mode', p: '~/lab/secret.txt', m: '600' }, { k: 'mode', p: '~/lab/notes.txt', m: '644' }, { k: 'mode', p: '~/lab/shared', m: '770' }],
      solution: 'cd ~/lab\nchmod 750 script.sh\nchmod 600 secret.txt\nchmod 644 notes.txt\nchmod 770 shared\nls -l' },
    { id: 'tm4', topic: 'perm', q: T('umask։ Նոր file-երը պետք է լինեն 640, directory-ները՝ 750։', 'umask. New files must be 640 and new directories 750.'),
      steps: [
        T('Սահմանեք այնպիսի umask, որ նոր file-երը ստանան 640, directory-ները՝ 750։', 'Set a umask so new files get 640 and new directories 750.'),
        T('Home-ում ստեղծեք `private` directory-ն և `diary.txt` file-ը։', 'Create the directory `private` and the file `diary.txt` in your home.'),
        T('`diary.txt`-ում գրեք `Dear diary`։ Ստուգեք `ls -l`-ով կամ `stat -c "%a %n"`-ով։', 'Write `Dear diary` into `diary.txt`. Check with `ls -l` or `stat -c "%a %n"`.')],
      setup: {},
      checks: [{ k: 'umask', m: '027' }, { k: 'mode', p: '~/private', m: '750' }, { k: 'mode', p: '~/diary.txt', m: '640' }, { k: 'has', p: '~/diary.txt', s: 'Dear diary' }],
      solution: 'umask 027\nmkdir private\necho "Dear diary" > diary.txt\nstat -c "%a %n" private diary.txt' },
    { id: 'tm5', topic: 'users', q: T('User-ներ և group-եր (ուսուցչի Exercise 1–3)։', 'Users and groups (the teacher’s Exercises 1–3).'),
      steps: [
        T('Ստեղծեք `developers` group-ը GID 2001-ով։', 'Create the group `developers` with GID 2001.'),
        T('Ստեղծեք `alice` user-ին՝ home directory-ով, `/bin/bash` shell-ով և «Alice Smith» comment-ով։', 'Create the user `alice` with a home directory, the `/bin/bash` shell and the comment “Alice Smith”.'),
        T('alice-ին ավելացրեք developers-ին։', 'Add alice to developers.'),
        T('Ստեղծեք `testers` group-ը և `bob` user-ին (home, bash)՝ միանգամից developers և testers group-երում։', 'Create the group `testers` and the user `bob` (home, bash) in both developers and testers in one command.'),
        T('Ստուգեք `id alice`-ով և `groups bob`-ով։', 'Check with `id alice` and `groups bob`.')],
      setup: {},
      checks: [{ k: 'group', g: 'developers', gid: 2001 }, { k: 'user', u: 'alice', home: '/home/alice', shell: '/bin/bash', comment: 'Alice Smith', homeDir: true }, { k: 'member', u: 'alice', g: 'developers' }, { k: 'group', g: 'testers' }, { k: 'user', u: 'bob', shell: '/bin/bash', homeDir: true }, { k: 'member', u: 'bob', g: 'developers' }, { k: 'member', u: 'bob', g: 'testers' }],
      solution: 'sudo groupadd -g 2001 developers\nsudo useradd -m -s /bin/bash -c "Alice Smith" alice\nsudo usermod -aG developers alice\nsudo groupadd testers\nsudo useradd -m -s /bin/bash -G developers,testers bob\nid alice\ngroups bob' },
    { id: 'tm6', topic: 'users', q: T('Ուղղեք bob-ի group-երը (Exercise 4)։ Ինչ-որ մեկը կատարել է `sudo usermod -G ops bob` առանց `-a`-ի։', 'Repair bob’s groups (Exercise 4). Someone ran `sudo usermod -G ops bob` without `-a`.'),
      steps: [
        T('Նայեք `groups bob`-ով, թե ինչ է մնացել։', 'Look with `groups bob` at what is left.'),
        T('Վերադարձրեք bob-ին developers և testers group-երը՝ ops-ը պահելով։', 'Put bob back into developers and testers while keeping ops.'),
        T('Մի փոխեք bob-ի primary group-ը։', 'Do not change bob’s primary group.')],
      setup: { groups: [['developers', 2001], ['testers', 2002], ['ops', 2003]], users: [{ name: 'bob', groups: ['ops'] }] },
      checks: [{ k: 'member', u: 'bob', g: 'developers' }, { k: 'member', u: 'bob', g: 'testers' }, { k: 'member', u: 'bob', g: 'ops' }, { k: 'member', u: 'bob', g: 'bob', d: T('bob-ի primary group-ը դեռ `bob` է', 'bob’s primary group is still `bob`') }],
      solution: 'groups bob\nsudo usermod -aG developers,testers bob\ngroups bob' },
    { id: 'tm7', topic: 'users', q: T('Ճիշտ վերանվանեք user-ին (Exercise 5)։', 'Rename a user properly (Exercise 5).'),
      steps: [
        T('`carol` user-ը արդեն կա։ Login-ը վերանվանեք `cjones`։', 'The user `carol` already exists. Rename the login to `cjones`.'),
        T('Նրա primary group-ը `carol`-ից վերանվանեք `cjones`։', 'Rename her primary group from `carol` to `cjones`.'),
        T('Home directory-ն տեղափոխեք `/home/cjones`։', 'Move the home directory to `/home/cjones`.'),
        T('Comment-ը դարձրեք «Carol Jones»։ Ստուգեք `getent passwd cjones`-ով։', 'Set the comment to “Carol Jones”. Check with `getent passwd cjones`.')],
      setup: { users: [{ name: 'carol' }] },
      checks: [{ k: 'user', u: 'cjones', home: '/home/cjones', comment: 'Carol Jones', homeDir: true }, { k: 'nouser', u: 'carol' }, { k: 'group', g: 'cjones' }, { k: 'nogroup', g: 'carol' }],
      solution: 'sudo usermod -l cjones carol\nsudo groupmod -n cjones carol\nsudo usermod -d /home/cjones -m cjones\nsudo usermod -c "Carol Jones" cjones\ngetent passwd cjones\nid cjones' },
    { id: 'tm8', topic: 'perm', q: T('Team folder (Exercise 11)։ alice-ը և bob-ը developers-ում են, cjones-ը՝ ոչ։', 'A shared team folder (Exercise 11). alice and bob are in developers; cjones is not.'),
      steps: [
        T('Ստեղծեք `/srv/project`-ը developers group-ի համար։', 'Create `/srv/project` for the developers group.'),
        T('Անդամները՝ ամբողջ մուտք, others-ը՝ ոչինչ, իսկ նոր file-երը պետք է ժառանգեն developers group-ը։', 'Members get full access, others nothing, and new files must inherit the developers group.'),
        T('alice-ի անունից (`sudo -u alice …`) ստեղծեք `plan.txt` այնտեղ և դարձրեք այն group-writable։', 'As alice (`sudo -u alice …`) create `plan.txt` there and make it group-writable.')],
      setup: { groups: [['developers', 2001]], users: [{ name: 'alice', groups: ['developers'] }, { name: 'bob', groups: ['developers'] }, { name: 'cjones' }] },
      checks: [{ k: 'own', p: '/srv/project', g: 'developers' }, { k: 'mode', p: '/srv/project', m: '2770' }, { k: 'own', p: '/srv/project/plan.txt', u: 'alice', g: 'developers' }, { k: 'can', u: 'bob', p: '/srv/project/plan.txt', op: 'rw' }, { k: 'cannot', u: 'cjones', p: '/srv/project', op: 'r' }],
      solution: 'sudo mkdir /srv/project\nsudo chown root:developers /srv/project\nsudo chmod 2770 /srv/project\nls -ld /srv/project\nsudo -u alice touch /srv/project/plan.txt\nsudo -u alice chmod 664 /srv/project/plan.txt\nsudo ls -l /srv/project' },
    { id: 'tm9', topic: 'perm', q: T('Marketing workspace (Exercise 14)։', 'A marketing workspace (Exercise 14).'),
      steps: [
        T('Ստեղծեք `marketing` group-ը և `dave`, `erin` user-ներին (home, bash) այդ group-ում։', 'Create the group `marketing` and the users `dave` and `erin` (home, bash) in it.'),
        T('`/srv/marketing`. անդամները՝ ամբողջ մուտք, others-ը՝ ոչինչ, նոր file-երը ժառանգում են group-ը, և անդամները չեն կարող ջնջել միմյանց file-երը։', '`/srv/marketing`: members get full access, others nothing, new files inherit the group, and members cannot delete each other’s files.'),
        T('dave-ի անունից ստեղծեք `handbook.txt`՝ «Welcome» տեքստով (`echo Welcome | sudo -u dave tee …`)։', 'As dave create `handbook.txt` with the text “Welcome” (`echo Welcome | sudo -u dave tee …`).'),
        T('handbook.txt. dave-ը խմբագրում է, group-ը միայն կարդում, others-ը՝ ոչինչ։', 'handbook.txt: dave can edit it, the group can only read, others get nothing.')],
      setup: { users: [{ name: 'cjones' }] },
      checks: [{ k: 'member', u: 'dave', g: 'marketing' }, { k: 'member', u: 'erin', g: 'marketing' }, { k: 'mode', p: '/srv/marketing', m: '3770' }, { k: 'own', p: '/srv/marketing', g: 'marketing' }, { k: 'own', p: '/srv/marketing/handbook.txt', u: 'dave', g: 'marketing' }, { k: 'mode', p: '/srv/marketing/handbook.txt', m: '640' }, { k: 'has', p: '/srv/marketing/handbook.txt', s: 'Welcome' }, { k: 'cannot', u: 'cjones', p: '/srv/marketing', op: 'x' }],
      solution: 'sudo groupadd marketing\nsudo useradd -m -s /bin/bash -G marketing dave\nsudo useradd -m -s /bin/bash -G marketing erin\nsudo mkdir /srv/marketing\nsudo chown root:marketing /srv/marketing\nsudo chmod 3770 /srv/marketing\necho Welcome | sudo -u dave tee /srv/marketing/handbook.txt\nsudo -u dave chmod 640 /srv/marketing/handbook.txt\nls -ld /srv/marketing' },
    { id: 'tm10', topic: 'perm', q: T('Գտեք, թե ինչու է մուտքը արգելված (Exercise 13)։ alice-ը developers-ում է, file-ի mode-ը ճիշտ է թվում, բայց նա չի կարողանում կարդալ այն։', 'Troubleshoot a denied file (Exercise 13). alice is in developers and the file’s mode looks right, yet she cannot read it.'),
      steps: [
        T('Փորձեք `sudo -u alice cat /srv/reports/q3.txt`։', 'Try `sudo -u alice cat /srv/reports/q3.txt`.'),
        T('Ստուգեք ամբողջ path-ը (`sudo ls -ld /srv/reports`)։', 'Check the whole path (`sudo ls -ld /srv/reports`).'),
        T('Ուղղեք այնպես, որ alice-ը կարդա file-ը, իսկ others-ը (cjones) ոչ մի մուտք չստանան։', 'Fix it so alice can read the file and others (cjones) get no access.')],
      setup: { groups: [['developers', 2001]], users: [{ name: 'alice', groups: ['developers'] }, { name: 'cjones' }], fs: [{ d: '/srv/reports', mode: '700', own: 'root:root' }, { f: '/srv/reports/q3.txt', mode: '640', own: 'root:developers', text: 'Q3 numbers' }] },
      checks: [{ k: 'can', u: 'alice', p: '/srv/reports/q3.txt', op: 'r' }, { k: 'cannot', u: 'cjones', p: '/srv/reports/q3.txt', op: 'r' }, { k: 'bits', p: '/srv/reports', m: 'o-rwx' }, { k: 'bits', p: '/srv/reports/q3.txt', m: 'o-rwx' }],
      solution: 'sudo -u alice cat /srv/reports/q3.txt     # Permission denied\nsudo ls -ld /srv/reports                  # drwx------ root root\nsudo chgrp developers /srv/reports\nsudo chmod 750 /srv/reports\nsudo -u alice cat /srv/reports/q3.txt     # Q3 numbers' },
    { id: 'tm11', topic: 'cmd', q: T('Մաքրեք log-երը `*` ընդհանրացումով։', 'Clean up the logs with `*` wildcards.'),
      steps: [
        T('`~/logs`-ում ստեղծեք `archive` directory-ն։', 'Create the `archive` directory in `~/logs`.'),
        T('Բոլոր `.log` file-երը տեղափոխեք `archive`։', 'Move every `.log` file into `archive`.'),
        T('Ջնջեք բոլոր `.bak` file-երը։ `readme.txt`-ը պետք է մնա։', 'Delete every `.bak` file. `readme.txt` must stay.'),
        T('Հաշվեք archive-ի file-երը՝ `ls archive | wc -l`։', 'Count the files in archive: `ls archive | wc -l`.')],
      setup: { fs: [{ f: '~/logs/app1.log', text: 'started' }, { f: '~/logs/app2.log' }, { f: '~/logs/error.log', text: 'error: disk full' }, { f: '~/logs/system.log' }, { f: '~/logs/app1.log.bak' }, { f: '~/logs/old.bak' }, { f: '~/logs/readme.txt', text: 'Logs live here' }] },
      checks: [{ k: 'count', p: '~/logs/archive', glob: '*.log', n: 4 }, { k: 'count', p: '~/logs', glob: '*.log', n: 0 }, { k: 'count', p: '~/logs', glob: '*.bak', n: 0 }, { k: 'has', p: '~/logs/archive/error.log', s: 'disk full' }, { k: 'file', p: '~/logs/readme.txt' }],
      solution: 'cd ~/logs\nmkdir archive\nmv *.log archive/\nrm *.bak\nls archive | wc -l' },
    { id: 'tm12', topic: 'perm', q: T('Սահմանափակեք, թե ով կարող է գործարկել script-ը (Exercise 9)։', 'Limit who can run a script (Exercise 9).'),
      steps: [
        T('Ստեղծեք `/srv/lab`-ը mode 755-ով։', 'Create `/srv/lab` with mode 755.'),
        T('Ստեղծեք `/srv/lab/deploy.sh`՝ `echo deployed` տեքստով։', 'Create `/srv/lab/deploy.sh` containing `echo deployed`.'),
        T('Owner-ը՝ alice, group-ը՝ developers։ Owner-ը՝ ամբողջ մուտք, group-ը կարող է կարդալ և գործարկել, others-ը՝ ոչինչ։', 'Owner alice, group developers. The owner gets full access, the group can read and run it, others get nothing.')],
      setup: { groups: [['developers', 2001]], users: [{ name: 'alice', groups: ['developers'] }, { name: 'bob', groups: ['developers'] }, { name: 'cjones' }] },
      checks: [{ k: 'mode', p: '/srv/lab', m: '755' }, { k: 'has', p: '/srv/lab/deploy.sh', s: 'echo deployed' }, { k: 'own', p: '/srv/lab/deploy.sh', u: 'alice', g: 'developers' }, { k: 'mode', p: '/srv/lab/deploy.sh', m: '750' }, { k: 'can', u: 'bob', p: '/srv/lab/deploy.sh', op: 'rx' }, { k: 'cannot', u: 'cjones', p: '/srv/lab/deploy.sh', op: 'x' }],
      solution: 'sudo mkdir -m 755 /srv/lab\necho "echo deployed" | sudo tee /srv/lab/deploy.sh\nsudo chown alice:developers /srv/lab/deploy.sh\nsudo chmod 750 /srv/lab/deploy.sh\nls -l /srv/lab' }
  ];

  /* ---------- one variant ---------- */
  // Shuffle, then take one question per topic first so a variant covers many topics.
  function pickSpread(pool, n, r) {
    const order = ACP.shuffle(pool, r); const out = []; const used = {};
    order.forEach(x => { if (out.length < n && !used[x.topic]) { out.push(x); used[x.topic] = 1; } });
    order.forEach(x => { if (out.length < n && out.indexOf(x) < 0) out.push(x); });
    return out;
  }
  function variant(v) {
    const r = ACP.rng(v * 31 + 500); // own seed, independent of the Python page
    const mc = pickSpread(MC, 6, r).map(x => {
      const order = ACP.shuffle([0, 1, 2, 3], r);
      return { id: x.id, type: 'mc', pts: 6, section: 'mc', topic: x.topic, q: x.q, code: x.code, lang: x.code ? 'c' : undefined, o: order.map(k => x.o[k]), a: order.indexOf(0), why: x.why, mono: x.mono };
    });
    const sa = pickSpread(SHORT, 2, r).map(x => Object.assign({ type: 'short', pts: 8, section: 'short' }, x));
    const p = PROB[(v * 7) % PROB.length];
    const pr = Object.assign({ type: 'problem', pts: 18, section: 'problem', lang: 'text' }, p);
    const tk = TERM[(v - 1) % TERM.length];
    const tm = { id: tk.id, type: 'term', pts: 30, section: 'term', topic: tk.topic, q: tk.q, task: { steps: tk.steps, setup: tk.setup, checks: tk.checks, solution: tk.solution } };
    return mc.concat(sa, [pr, tm]);
  }

  ACP.registerBank('os', { variant, sections, topics, MC, SHORT, PROB, TERM });
})();
