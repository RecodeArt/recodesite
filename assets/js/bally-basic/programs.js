// ----------------------------------------------------
// Programs from "PIX-ART" (Dietrich & Molnar), Computer Graphics and Art, Yearbook vol.5, p.4-13
//
// status : "printed"        listing as printed in the magazine, runs as is
//          "corrected"      printed listing with minimal corrections (errors of the printed version),
//                           listed in "notes" ; the faulty printed version is not included
//          "reconstruction" not printed : rewritten from the description in the article
//
// videos : optional, shown under the notes : [{ youtube : '<video id>', title : '...' }]
// ----------------------------------------------------

// video of the three SCROLL programs running on a Bally Arcade (1978), shared by the 3 programs
const VIDEO_SCROLL = { youtube : '00wArO-e_YM', title : 'Scroll One, Two and Three — Larry Cuba, Bally Arcade, 1978' };

const BALLY_PROGRAMS = [

{
    id      : 'sun',
    title   : 'SUN',
    author  : 'Julie Boren',
    page    : 8,
    status  : 'corrected',
    notes   : 'The printed listing has two errors: loop 100 goes down with STEP N (positive), so it runs only once, '
            + 'and line 1010 draws to (0,Y) instead of going back to the fixed point described in the text. '
            + 'Corrections: 100 STEP -N (down the right border) and 1010 LINE 0,-44,0 (back to the fixed point, middle of the bottom line, without drawing). '
            + 'Every ray is drawn in reverse mode (3): pixels shared by several rays cancel each other and reveal the structure of the LINE algorithm. '
            + 'The passes N = 1, 3, 5 are superimposed.',
    code    :
`10 N=1
20 LINE 0,-44,0
30 X=-80
40 FOR Y=-44 TO 43 STEP N
50 GOSUB 1000
60 NEXT Y
70 FOR X=-80 TO 79
80 GOSUB 1000
90 NEXT X
100 FOR Y=43 TO -43 STEP -N
110 GOSUB 1000
120 NEXT Y
130 N=N+2
140 IF N<6 GOTO 30
150 STOP
1000 LINE X,Y,3
1010 LINE 0,-44,0
1020 RETURN`
},

{
    id      : 'mod1',
    title   : 'MOD 1',
    author  : 'Dan Sandin',
    page    : 9,
    status  : 'reconstruction',
    notes   : 'Not printed. From the text: the whole screen is scanned pixel by pixel (160 x 88 = 14,080 evaluations) '
            + 'and a pixel is drawn only where X*X+Y*Y is even. Taken literally, this gives a checkerboard, not circles: '
            + 'X*X+Y*Y always has the same parity as X+Y. The real MOD 1 probably divided by a factor first, like "MOD 2, constant D".',
    code    :
`10 CLEAR
20 FOR Y=43 TO -44 STEP -1
30 FOR X=-80 TO 79
40 M=(X*X+Y*Y)/2
50 IF RM=0 BOX X,Y,1,1,1
60 NEXT X
70 NEXT Y
80 STOP`
},

{
    id      : 'mod2-flat',
    title   : 'MOD 2, constant D',
    author  : 'Dan Sandin',
    page    : 9,
    status  : 'reconstruction',
    notes   : 'Variation described in the text: "without incrementing D, the result would be a regular pattern of circles of the same size". '
            + 'Line 40 (D=D+2) is removed and D is fixed. Try other values of D on line 20.',
    code    :
`10 CLEAR
20 D=20
30 FOR Y=43 TO -44 STEP -1
50 FOR X=-80 TO 79
60 M=(X*X+Y*Y)/D/2
70 IF RM=0 BOX X,Y,1,1,1
80 NEXT X
90 NEXT Y
100 STOP`
},

{
    id      : 'mod2',
    title   : 'MOD 2',
    author  : 'Dan Sandin',
    page    : 9,
    status  : 'printed',
    notes   : 'Complete listing, no correction. A pixel is drawn when (X*X+Y*Y)/D is even (RM = remainder of the last division). '
            + 'D grows by 2 after each scanned line: the circles seem mapped onto a sphere. About 15 minutes at the original speed.',
    code    :
`10 CLEAR
20 D=5
30 FOR Y=43 TO -44 STEP -1
40 D=D+2
50 FOR X=-80 TO 79
60 M=(X*X+Y*Y)/D/2
70 IF RM=0 BOX X,Y,1,1,1
80 NEXT X
90 NEXT Y
100 STOP`
},

{
    id      : 'scroll1',
    title   : 'SCROLL #1',
    author  : 'Larry Cuba',
    page    : 12,
    videos  : [VIDEO_SCROLL],
    status  : 'corrected',
    notes   : 'Added 70 GOTO 10: the listing stops after a single PRINT, while the text describes a continuous scroll. '
            + 'Each row of boxes has a random step S and a random width C (at least one pixel between two boxes).',
    code    :
`10 S=4+RND(4)
20 C=RND(S-1)
30 FOR A=-72 TO 70 STEP S
40 BOX A,-39,C,8,1
50 NEXT A
60 PRINT
70 GOTO 10`
},

{
    id      : 'scroll2',
    title   : 'SCROLL #2',
    author  : 'Larry Cuba',
    page    : 12,
    videos  : [VIDEO_SCROLL],
    status  : 'corrected',
    notes   : 'The printed listing reads "C + RND" at line 20, which stops the interpreter. '
            + 'Corrections: 20 C=RND(S-1) and added 100 GOTO 10. The nested loop on B draws boxes one pixel high, '
            + 'as wide as in SCROLL #1, with a random vertical gap.',
    code    :
`10 S=4+RND(4)
20 C=RND(S-1)
30 FOR A=-72 TO 79 STEP S
40 T=RND(3)+1
50 FOR B=-43 TO -36 STEP T
60 BOX A,B,C,1,1
70 NEXT B
80 NEXT A
90 PRINT
100 GOTO 10`
},

{
    id      : 'scroll3',
    title   : 'SCROLL #3',
    author  : 'Larry Cuba',
    page    : 12,
    videos  : [VIDEO_SCROLL],
    status  : 'reconstruction',
    notes   : 'Not printed. From the text: #1 and #2 merged, the loop of #1 then the two nested loops of #2, '
            + 'the second scan along the X axis being drawn in reverse mode (3).',
    code    :
`10 S=4+RND(4)
20 C=RND(S-1)
30 FOR A=-72 TO 70 STEP S
40 BOX A,-39,C,8,1
50 NEXT A
60 FOR A=-72 TO 79 STEP S
70 T=RND(3)+1
80 FOR B=-43 TO -36 STEP T
90 BOX A,B,C,1,3
100 NEXT B
110 NEXT A
120 PRINT
130 GOTO 10`
},

{
    id      : 'near-neighbor',
    title   : 'NEAR NEIGHBOR (sides)',
    author  : 'Dan Sandin',
    page    : 9,
    status  : 'reconstruction',
    notes   : 'Not printed. From the text: a point is picked at random; if it is off and none of its neighbors (here the 4 pixels sharing a side) '
            + 'is on, a one pixel box is drawn there. Otherwise a new point is picked. The program never ends (STOP button).',
    code    :
`10 CLEAR
20 X=RND(160)-81
30 Y=RND(88)-45
40 IF PX(X,Y) GOTO 20
50 IF PX(X-1,Y)+PX(X+1,Y)+PX(X,Y-1)+PX(X,Y+1) GOTO 20
60 BOX X,Y,1,1,1
70 GOTO 20`
},

{
    id      : 'near-neighbor-corners',
    title   : 'NEAR NEIGHBOR (corners)',
    author  : 'Dan Sandin',
    page    : 9,
    status  : 'reconstruction',
    notes   : 'Second version described in the article: the 4 pixels sharing a corner are tested too.',
    code    :
`10 CLEAR
20 X=RND(160)-81
30 Y=RND(88)-45
40 IF PX(X,Y) GOTO 20
50 IF PX(X-1,Y)+PX(X+1,Y)+PX(X,Y-1)+PX(X,Y+1) GOTO 20
60 IF PX(X-1,Y-1)+PX(X+1,Y-1)+PX(X-1,Y+1)+PX(X+1,Y+1) GOTO 20
70 BOX X,Y,1,1,1
80 GOTO 20`
},

{
    id      : 'frankel',
    title   : 'NEAR NEIGHBOR, large then small boxes',
    author  : 'Rick Frankel',
    page    : 12,
    status  : 'reconstruction',
    notes   : 'Not printed. From the text: Rick Frankel first fills the screen with larger boxes (here 3 x 3, 600 attempts), '
            + 'then goes on with small ones (1 pixel), never touching a neighbor.',
    code    :
`10 CLEAR
20 FOR K=1 TO 600
30 X=RND(156)-79
40 Y=RND(84)-43
50 F=0
60 FOR I=-2 TO 2
70 FOR J=-2 TO 2
80 F=F+PX(X+I,Y+J)
90 NEXT J
100 NEXT I
110 IF F=0 BOX X,Y,3,3,1
120 NEXT K
200 X=RND(160)-81
210 Y=RND(88)-45
220 IF PX(X,Y) GOTO 200
230 IF PX(X-1,Y)+PX(X+1,Y)+PX(X,Y-1)+PX(X,Y+1) GOTO 200
240 IF PX(X-1,Y-1)+PX(X+1,Y-1)+PX(X-1,Y+1)+PX(X+1,Y+1) GOTO 200
250 BOX X,Y,1,1,1
260 GOTO 200`
},

{
    id      : 'box-theme',
    title   : 'Variations on the Box Theme',
    author  : 'Zsuzsanna Molnar',
    page    : 6,
    status  : 'reconstruction',
    notes   : 'Interpretation. From the text: fourfold symmetry with boxes, plus a fifth overlaid box; '
            + 'the audience jointly set the horizontal (H) and vertical (V) growth rate of the boxes. '
            + 'Here H and V are random; concentric boxes drawn in reverse mode (3) give the square rings seen in the pictures.',
    code    :
`10 CLEAR
20 H=RND(4)+1
30 V=RND(4)+1
40 P=RND(30)+10
50 Q=RND(14)+6
60 FOR K=1 TO 8
70 BOX P,Q,K*H,K*V,3
80 BOX -P,Q,K*H,K*V,3
90 BOX P,-Q,K*H,K*V,3
100 BOX -P,-Q,K*H,K*V,3
110 BOX 0,0,K*H*2,K*V*2,3
120 NEXT K
130 STOP`
},

{
    id      : 'arrows',
    title   : 'Arrows',
    author  : 'Steve Wengerski',
    page    : 12,
    status  : 'reconstruction',
    notes   : 'Interpretation. From the text: arrows march across the screen; each new arrow erases the previous one by drawing over it '
            + 'in reverse mode. Two armies go in opposite directions and cross each other. The program loops (STOP button).',
    code    :
`10 CLEAR
20 A=50
30 B=-50
40 GOSUB 500
50 GOSUB 600
60 FOR T=1 TO 30
70 GOSUB 500
80 GOSUB 600
90 A=A-3
100 B=B+3
110 GOSUB 500
120 GOSUB 600
130 NEXT T
140 GOTO 20
500 REM ARROW POINTING LEFT, TIP AT A
510 FOR I=0 TO 24 STEP 3
520 LINE A+I+30,40,0
530 LINE A+I,0,3
540 LINE A+I+30,-40,3
550 NEXT I
560 RETURN
600 REM ARROW POINTING RIGHT, TIP AT B
610 FOR I=0 TO 24 STEP 3
620 LINE B-I-30,40,0
630 LINE B-I,0,3
640 LINE B-I-30,-40,3
650 NEXT I
660 RETURN`
},

];
