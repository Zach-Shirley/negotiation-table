# Balance

All players here are scripts, not people. They use only what a player can see.

"Share" is how much of the gain between walking away and your best possible deal the player got. 0 is no better than leaving, 100 is the best anyone could do. BAD means worse than leaving.

## Every table, five ways of playing

```
crane        108 deals   38 ok   7 edge | hones deal  50 t7 | aggre storm   0 t5 | soft deal  42 t6 | bluff deal  76 t7 | analy deal  42 t9
hall         108 deals   43 ok   6 edge | hones deal  68 t7 | aggre broke   0 t2 | soft BAD   -3 t4 | bluff deal  34 t7 | analy deal  84 t6
ferry        108 deals   33 ok   9 edge | hones deal  52 t7 | aggre deal  52 t7 | soft deal  26 t3 | bluff deal  52 t7 | analy deal  52 t7
loan          65 deals   14 ok   4 edge | hones deal  58 t7 | aggre deal   0 t6 | soft deal  43 t4 | bluff deal   0 t6 | analy deal  62 t8
quarry        81 deals   24 ok   4 edge | hones deal  59 t4 | aggre BAD  -30 t4 | soft deal  50 t2 | bluff BAD  -59 t3 | analy deal  48 t5
clinic       108 deals   43 ok   7 edge | hones deal  71 t8 | aggre deal  76 t8 | soft deal  51 t4 | bluff deal  71 t8 | analy deal  71 t7
rooms         81 deals   42 ok   8 edge | hones deal  35 t10 | aggre deal  13 t10 | soft deal  13 t9 | bluff storm   0 t3 | analy deal   2 t10
pier          81 deals   15 ok   4 edge | hones deal   5 t12 | aggre BAD  -130 t11 | soft BAD  -130 t11 | bluff BAD  -105 t11 | analy deal  30 t12
strike       108 deals   43 ok  17 edge | hones deal  78 t10 | aggre deal  25 t12 | soft deal  58 t8 | bluff deal  78 t8 | analy deal  64 t10
crates        81 deals   26 ok   5 edge | hones deal  37 t5 | aggre deal  86 t4 | soft deal  46 t3 | bluff deal  51 t4 | analy deal  54 t5
barley       144 deals   42 ok   6 edge | hones deal  59 t7 | aggre deal  32 t7 | soft BAD  -22 t3 | bluff deal  14 t6 | analy deal  59 t8
vote         108 deals   63 ok  45 edge | hones deal  54 t11 | aggre storm   0 t8 | soft deal  58 t12 | bluff deal  65 t7 | analy deal  31 t12
fog          108 deals   38 ok   7 edge | hones deal  84 t11 | aggre deal  86 t8 | soft BAD   -2 t11 | bluff BAD   -2 t11 | analy deal  32 t11
drawing       81 deals   29 ok   7 edge | hones deal  40 t11 | aggre storm   0 t7 | soft deal  35 t9 | bluff deal  68 t10 | analy deal  35 t11
gale          81 deals   28 ok  10 edge | hones deal  65 t5 | aggre deal  93 t3 | soft deal  65 t3 | bluff deal  46 t10 | analy deal  65 t5
harbour      324 deals  149 ok  27 edge | hones deal  67 t12 | aggre deal  85 t12 | soft deal  33 t12 | bluff deal  67 t11 | analy deal  67 t12
honest      deals 100%  own share 55  bad 0  joint 95%  best in 6  trust 70
aggressive  deals 75%  own share 24  bad 2  joint 91%  best in 6  trust 41
soft        deals 100%  own share 23  bad 4  joint 91%  best in 0  trust 71
bluffing    deals 94%  own share 28  bad 3  joint 89%  best in 5  trust 52
analytical  deals 100%  own share 50  bad 0  joint 93%  best in 5  trust 67
```

## 600 random one-to-one deals with random people

The last three are people looking for a shortcut: opening with ultimatums, only waiting, or getting up to leave straight away.

```
honest      own 55  deals 94%  of the joint best 97%  trust 61  best in 29%  turns 6.4
aggressive  own 43  deals 60%  of the joint best 97%  trust 30  best in 44%  turns 5.9
soft        own 39  deals 96%  of the joint best 96%  trust 65  best in 5%  turns 4.7
bluffing    own 50  deals 82%  of the joint best 97%  trust 39  best in 30%  turns 6.5
analytical  own 56  deals 93%  of the joint best 97%  trust 62  best in 34%  turns 7.9
ultimatum   own 23  deals 55%  of the joint best 95%  trust 19  best in 1%  turns 6.1
nagging     own 44  deals 89%  of the joint best 95%  trust 49  best in 17%  turns 9.3
walker      own 26  deals 47%  of the joint best 94%  trust 48  best in 16%  turns 2.4
greed high  hones 54  aggre 41  soft 39  bluff 51  analy 53  ultim 26  naggi 43  walke 28
greed low   hones 57  aggre 43  soft 39  bluff 51  analy 59  ultim 21  naggi 45  walke 23
hard high   hones 50  aggre 40  soft 34  bluff 45  analy 51  ultim 17  naggi 40  walke 25
hard low    hones 61  aggre 46  soft 43  bluff 54  analy 62  ultim 29  naggi 47  walke 26
open high   hones 56  aggre 45  soft 39  bluff 51  analy 58  ultim 24  naggi 42  walke 25
open low    hones 54  aggre 41  soft 38  bluff 49  analy 54  ultim 22  naggi 45  walke 27
pride high  hones 54  aggre 32  soft 38  bluff 47  analy 55  ultim 13  naggi 42  walke 16
pride low   hones 57  aggre 58  soft 40  bluff 53  analy 58  ultim 32  naggi 46  walke 32
sharp high  hones 55  aggre 43  soft 38  bluff 50  analy 57  ultim 23  naggi 45  walke 25
sharp low   hones 56  aggre 45  soft 41  bluff 50  analy 58  ultim 23  naggi 45  walke 27
```

## Whole seasons (60 each, tables in a random order)

"mixed" picks a style at random for each table.

```
honest      share  53 deals 15.0 bad 0.0 trust 80 gossip 0.0 | purse 5.7 wall 9.5 people 6.7 freedom 6.0 | kept 60
aggressive  share  24 deals 11.2 bad 3.0 trust 44 gossip 0.0 | purse 7.9 wall 1.0 people 4.7 freedom 3.3 | lost 34, higher 26
soft        share  28 deals 16.0 bad 3.0 trust 84 gossip 0.0 | purse 3.0 wall 7.0 people 7.0 freedom 3.0 | company 60
bluffing    share  23 deals 13.1 bad 3.0 trust 40 gossip 6.0 | purse 6.6 wall 3.3 people 1.8 freedom 4.1 | lost 47, hollow 4, shared 9
analytical  share  55 deals 16.0 bad 0.0 trust 80 gossip 0.0 | purse 5.0 wall 9.0 people 7.0 freedom 6.1 | kept 59, company 1
mixed       share  37 deals 15.0 bad 1.9 trust 68 gossip 1.5 | purse 5.3 wall 6.4 people 6.7 freedom 3.9 | higher 16, shared 12, company 16, kept 8, lost 8
{ kept: 127, lost: 89, higher: 42, company: 77, hollow: 4, shared: 21 }
```

Made with `node tools/measure.js`, `node tools/random.js 600` and `node tools/seasons.js 60`.


## Do the group tables leave enough moves?

Each group table, 60 different starting moods, five ways of playing. The number after the name is how many moves the table allows; "time" is how often moves ran out; the last number is the average share.

```
strike   18 hones deal:60 t11 69 | aggre deal:59,time:1 t11 45 | soft deal:60 t10 65 | bluff deal:60 t10 67 | analy deal:51,time:9 t13 53
vote     14 hones deal:56,time:4 t10 47 | aggre deal:50,storm:10 t10 59 | soft deal:60 t10 64 | bluff deal:59,time:1 t9 62 | analy deal:56,time:4 t11 51
fog      12 hones deal:50,time:10 t11 70 | aggre deal:57,time:2,storm:1 t9 41 | soft deal:59,time:1 t9 54 | bluff deal:45,storm:6,time:9 t10 26 | analy deal:57,time:3 t10 61
gale     11 hones deal:57,time:3 t6 57 | aggre deal:60 t3 93 | soft deal:60 t3 67 | bluff deal:55,time:5 t7 44 | analy deal:42,time:18 t5 46
harbour  16 hones deal:58,time:2 t11 76 | aggre deal:60 t11 93 | soft deal:60 t12 48 | bluff deal:60 t11 69 | analy deal:59,time:1 t12 72
```
