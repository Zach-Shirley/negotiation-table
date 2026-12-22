# Balance

All players here are scripts, not people. They use only what a player can see.

"Share" is how much of the gain between walking away and your best possible deal the player got. 0 is no better than leaving, 100 is the best anyone could do. BAD means worse than leaving.

## Every table, five ways of playing

```
crane        108 deals   38 ok   7 edge | hones deal  50 t7 | aggre storm   0 t5 | soft deal  42 t6 | bluff deal  61 t8 | analy deal  50 t8
hall         108 deals   43 ok   6 edge | hones deal  50 t6 | aggre deal  66 t7 | soft BAD   -3 t5 | bluff deal  13 t9 | analy deal  66 t6
ferry        108 deals   33 ok   9 edge | hones deal  52 t9 | aggre storm   0 t4 | soft deal  26 t9 | bluff storm   0 t4 | analy deal  52 t9
loan          81 deals   23 ok   6 edge | hones deal  65 t7 | aggre deal  79 t7 | soft deal  30 t5 | bluff deal  79 t4 | analy deal  65 t7
quarry        81 deals   15 ok   3 edge | hones deal  36 t9 | aggre BAD  -14 t7 | soft BAD  -59 t2 | bluff BAD  -14 t5 | analy deal  50 t9
clinic       108 deals   43 ok   7 edge | hones deal  51 t6 | aggre deal  71 t7 | soft deal  20 t6 | bluff deal  51 t7 | analy deal  51 t7
rooms         81 deals   37 ok   8 edge | hones deal  56 t8 | aggre storm   0 t4 | soft deal  29 t5 | bluff storm   0 t3 | analy deal  33 t10
pier          81 deals    7 ok   3 edge | hones time   0 t11 | aggre time   0 t11 | soft time   0 t11 | bluff deal  13 t10 | analy BAD  -119 t10
strike       108 deals   43 ok  17 edge | hones time   0 t13 | aggre deal  58 t10 | soft deal  73 t12 | bluff deal  40 t12 | analy deal  47 t10
crates        81 deals   26 ok   5 edge | hones deal  37 t7 | aggre deal  51 t7 | soft deal  46 t4 | bluff deal  51 t6 | analy deal  80 t7
barley       108 deals   38 ok   6 edge | hones deal  58 t7 | aggre deal  13 t7 | soft BAD  -21 t3 | bluff deal  13 t6 | analy deal  58 t7
vote         108 deals   63 ok  45 edge | hones deal  58 t7 | aggre deal  42 t11 | soft deal  65 t8 | bluff deal  58 t7 | analy deal  58 t11
fog          108 deals   54 ok   9 edge | hones time   0 t9 | aggre deal  88 t4 | soft deal  74 t6 | bluff time   0 t9 | analy deal  27 t8
drawing       81 deals   24 ok   6 edge | hones deal  33 t9 | aggre storm   0 t7 | soft deal  33 t7 | bluff deal  64 t10 | analy deal  33 t10
gale          81 deals   28 ok  10 edge | hones deal  65 t5 | aggre deal  93 t4 | soft deal  24 t4 | bluff deal  65 t4 | analy deal  65 t5
harbour      324 deals  149 ok  27 edge | hones deal  67 t11 | aggre deal  97 t9 | soft deal  31 t12 | bluff deal  67 t9 | analy deal  67 t10
honest      deals 81%  own share 42  bad 0  joint 95%  best in 3  trust 67
aggressive  deals 69%  own share 40  bad 1  joint 89%  best in 6  trust 31
soft        deals 94%  own share 26  bad 3  joint 91%  best in 2  trust 67
bluffing    deals 81%  own share 35  bad 1  joint 89%  best in 4  trust 43
analytical  deals 100%  own share 43  bad 1  joint 94%  best in 5  trust 67
```

## 600 random one-to-one deals with random people

The last three are people looking for a shortcut: opening with ultimatums, only waiting, or getting up to leave straight away.

```
honest      own 55  deals 93%  of the joint best 97%  trust 61  best in 28%  turns 6.5
aggressive  own 42  deals 60%  of the joint best 97%  trust 30  best in 44%  turns 5.9
soft        own 39  deals 96%  of the joint best 96%  trust 65  best in 5%  turns 4.7
bluffing    own 50  deals 82%  of the joint best 97%  trust 39  best in 29%  turns 6.5
analytical  own 56  deals 93%  of the joint best 97%  trust 62  best in 34%  turns 7.9
ultimatum   own 23  deals 54%  of the joint best 95%  trust 19  best in 1%  turns 6.1
nagging     own 44  deals 89%  of the joint best 95%  trust 49  best in 18%  turns 9.3
walker      own 26  deals 47%  of the joint best 94%  trust 48  best in 16%  turns 2.4
greed high  hones 54  aggre 41  soft 39  bluff 51  analy 53  ultim 25  naggi 43  walke 28
greed low   hones 57  aggre 43  soft 39  bluff 50  analy 59  ultim 21  naggi 45  walke 23
hard high   hones 50  aggre 39  soft 35  bluff 44  analy 50  ultim 17  naggi 40  walke 25
hard low    hones 60  aggre 46  soft 43  bluff 54  analy 61  ultim 29  naggi 47  walke 26
open high   hones 56  aggre 45  soft 39  bluff 50  analy 58  ultim 24  naggi 42  walke 25
open low    hones 54  aggre 40  soft 38  bluff 49  analy 54  ultim 22  naggi 45  walke 27
pride high  hones 54  aggre 32  soft 38  bluff 47  analy 55  ultim 13  naggi 42  walke 16
pride low   hones 57  aggre 58  soft 40  bluff 53  analy 57  ultim 32  naggi 46  walke 32
sharp high  hones 55  aggre 43  soft 39  bluff 50  analy 57  ultim 23  naggi 45  walke 25
sharp low   hones 56  aggre 45  soft 41  bluff 50  analy 58  ultim 22  naggi 44  walke 27
```

## Whole seasons (60 each, tables in a random order)

"mixed" picks a style at random for each table.

```
honest      share  48 deals 14.0 bad 0.0 trust 78 gossip 0.0 | purse 4.0 wall 10.0 people 8.0 freedom 5.5 | kept 28, shared 32
aggressive  share  38 deals 11.0 bad 1.1 trust 36 gossip 0.0 | purse 8.9 wall 1.1 people 6.7 freedom 3.8 | higher 60
soft        share  23 deals 14.0 bad 3.0 trust 77 gossip 0.0 | purse 3.0 wall 4.0 people 7.0 freedom 2.9 | higher 60
bluffing    share  42 deals 13.8 bad 1.3 trust 40 gossip 6.0 | purse 4.9 wall 5.0 people 8.0 freedom 2.0 | company 15, higher 45
analytical  share  43 deals 16.0 bad 1.0 trust 79 gossip 0.0 | purse 6.4 wall 9.0 people 9.0 freedom 0.0 | company 60
mixed       share  38 deals 13.7 bad 1.3 trust 62 gossip 1.5 | purse 5.1 wall 6.1 people 7.0 freedom 3.4 | higher 15, shared 14, lost 7, company 17, hollow 3, kept 4
{ kept: 32, shared: 46, higher: 180, company: 92, lost: 7, hollow: 3 }
```

Made with `node tools/measure.js`, `node tools/random.js 600` and `node tools/seasons.js 60`.
