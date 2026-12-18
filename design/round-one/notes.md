# 河津医院门位记录

依据站内钥匙与线路资料。全部字族取自系统通用字体栈，Georgia 不可用时退回本机衬线字，不分发字体文件。实际中文字体、字重、断行因设备而异。颜色按底色、正文、重点和次要分配，比例暂未实测。未锁定。

## A　以网格找房间

延续时保留上述阅读关系及次序：F5、河津、未来综合医院、西北侧地下车库、B2、电气室、高风险、建议组队。主字族 sans-serif。底色 #10171b，主文 #eff4e9，重点 #ffd447，次要 #a9cbd4。精确字号、留白、字距与对齐见下列规则。

```css
*{box-sizing:border-box}body{margin:0;min-height:100svh;background:#10171b;color:#eff4e9;--a:#ffd447;--s:#a9cbd4;font:clamp(15px,2.4vmin,26px)/1.45 sans-serif;display:grid;grid-template-columns:1fr 1fr;align-content:center;padding:6vw;gap:1.5vw}b{grid-column:1/-1;font:900 28vmin/.95 monospace;color:var(--a)}.t2{font-size:6vmin;font-weight:700}.t3,.t5,.t7{text-align:right}.t4{font:700 6vmin monospace}.t0{letter-spacing:.8em;color:var(--s)}
```

## B　以医院名称为阅读中心

延续时保留上述阅读关系及次序：河津、未来综合医院、F5、西北侧地下车库、B2、电气室、高风险、建议组队。主字族 serif。底色 #eae6d8，主文 #1f2725，重点 #913a21，次要 #48574d。精确字号、留白、字距与对齐见下列规则。

```css
*{box-sizing:border-box}body{margin:0;min-height:100svh;background:#eae6d8;color:#1f2725;--a:#913a21;--s:#48574d;font:clamp(15px,2.4vmin,26px)/1.45 serif;text-align:center;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:2vh;padding:5vw}.t0{letter-spacing:1em;margin-left:1em}.t2{font-size:11vmin;letter-spacing:.08em}.t1{color:var(--a);font:italic 7vmin Georgia,serif;margin-bottom:6vh}.t3{letter-spacing:.32em;color:var(--s)}.t4{font-size:4vmin}.t5{font-size:6vmin}.t6{color:var(--a);margin-top:4vh}
```

## C　地下车库按垂直方向分层

延续时保留上述阅读关系及次序：河津、未来综合医院、西北侧地下车库、电气室、F5、B2、高风险、建议组队。主字族 sans-serif。底色 #071d20，主文 #e5faf3，重点 #79f4c3，次要 #a2c4cc。精确字号、留白、字距与对齐见下列规则。

```css
*{box-sizing:border-box}body{margin:0;min-height:100svh;background:#071d20;color:#e5faf3;--a:#79f4c3;--s:#a2c4cc;font:clamp(15px,2.4vmin,26px)/1.45 sans-serif;display:flex;justify-content:center;flex-direction:row-reverse;gap:3.4vw;padding:7vh 4vw;align-items:flex-start}span{writing-mode:vertical-rl;letter-spacing:.25em}.t2{font-size:7vmin}.t3{margin-top:10vh;color:var(--s)}.t5{font-size:9vmin;align-self:center}.t4{font:900 15vmin/1 monospace;align-self:flex-end;color:var(--a)}.t1{color:var(--s)}.t6,.t7{align-self:end}
```

## D　先识别危险再确认入口

延续时保留上述阅读关系及次序：高风险、建议组队、河津、未来综合医院、F5、西北侧地下车库、B2、电气室。主字族 sans-serif。底色 #310d12，主文 #fde8dd，重点 #ffa174，次要 #ccaeaa。精确字号、留白、字距与对齐见下列规则。

```css
*{box-sizing:border-box}body{margin:0;min-height:100svh;background:#310d12;color:#fde8dd;--a:#ffa174;--s:#ccaeaa;font:clamp(15px,2.4vmin,26px)/1.45 sans-serif;padding:6vw;display:flex;flex-direction:column;align-items:flex-start;gap:1.3vh}.t6{font-size:20vmin;line-height:1.15;color:var(--a);font-weight:900}.t7{font-size:6vmin;letter-spacing:.3em}.t0{margin-top:auto;color:var(--s)}.t2{font-size:5vmin}.t1,.t4{align-self:flex-end;font:700 5vmin monospace}.t3,.t5{align-self:flex-end;color:var(--s)}
```

## E　地上坐标与地下楼层对读

延续时保留上述阅读关系及次序：F5、B2、河津、电气室、未来综合医院、西北侧地下车库、高风险、建议组队。主字族 monospace。底色 #f3f0e9，主文 #0c1c34，重点 #214cad，次要 #515e78。精确字号、留白、字距与对齐见下列规则。

```css
*{box-sizing:border-box}body{margin:0;min-height:100svh;background:#f3f0e9;color:#0c1c34;--a:#214cad;--s:#515e78;font:clamp(15px,2.4vmin,26px)/1.45 monospace;display:grid;grid-template-columns:repeat(2,1fr);align-content:center;gap:2vh 4vw;padding:4vw}span:nth-child(even){text-align:right}b{font:700 29vmin/1 monospace;letter-spacing:-.09em}.t4,.t5{color:var(--a)}.t2,.t3{font:600 3.4vmin sans-serif}.t6,.t7{margin-top:15vh;color:var(--s)}
```

## F　以房间为终点逐级缩进

延续时保留上述阅读关系及次序：河津、F5、未来综合医院、西北侧地下车库、B2、电气室、高风险、建议组队。主字族 serif。底色 #13131c，主文 #f1eef8，重点 #c2a7ff，次要 #b8b9d5。精确字号、留白、字距与对齐见下列规则。

```css
*{box-sizing:border-box}body{margin:0;min-height:100svh;background:#13131c;color:#f1eef8;--a:#c2a7ff;--s:#b8b9d5;font:clamp(15px,2.4vmin,26px)/1.45 serif;display:flex;flex-direction:column;justify-content:center;gap:2vh;padding:5vw}b{font:italic 6vmin Georgia;color:var(--a)}.t1{margin-left:8%}.t2{font-size:4vmin;margin-left:16%}.t3{margin-left:24%;color:var(--s)}.t4{margin-left:32%}.t5{margin-left:40%;font-size:12vmin}.t6,.t7{margin-left:40%;letter-spacing:.35em}
```

## G　将转向与下楼看作连续口令

延续时保留上述阅读关系及次序：河津、未来综合医院、西北侧地下车库、B2、电气室、F5、高风险、建议组队。主字族 sans-serif。底色 #f7d94b，主文 #171816，重点 #721e15，次要 #48401d。精确字号、留白、字距与对齐见下列规则。

```css
*{box-sizing:border-box}body{margin:0;min-height:100svh;background:#f7d94b;color:#171816;--a:#721e15;--s:#48401d;font:clamp(15px,2.4vmin,26px)/1.45 sans-serif;padding:6vw;display:flex;flex-wrap:wrap;align-content:flex-end;gap:1vh 3vw;font-weight:800}span:nth-child(-n+3){width:100%;font-size:10vmin;line-height:1.06}.t0{color:var(--s)}.t4,.t5{font-size:13vmin;color:var(--a)}.t1{width:100%;margin-top:8vh;font:800 4vmin monospace}
```

## H　从侧边读出地点与撤退风险

延续时保留上述阅读关系及次序：F5、高风险、河津、未来综合医院、建议组队、西北侧地下车库、B2、电气室。主字族 sans-serif。底色 #12293f，主文 #f7faff，重点 #8cedff，次要 #b1bfd7。精确字号、留白、字距与对齐见下列规则。

```css
*{box-sizing:border-box}body{margin:0;min-height:100svh;background:#12293f;color:#f7faff;--a:#8cedff;--s:#b1bfd7;font:clamp(15px,2.4vmin,26px)/1.45 sans-serif;padding:6vw;display:grid;grid-template-columns:1fr 2fr;align-content:space-between;gap:3vh;text-align:right}b{font:400 11vmin monospace;color:var(--a)}.t1,.t0,.t7,.t4{text-align:left}.t0{font-size:5vmin}.t2{font-size:7vmin}.t3,.t6{color:var(--s)}.t5{font:800 13vmin/1.1 serif}
```

## I　把地点压成一次简报

延续时保留上述阅读关系及次序：河津、F5、高风险、建议组队、未来综合医院、西北侧地下车库、B2、电气室。主字族 serif。底色 #d9e3da，主文 #132721，重点 #8b301e，次要 #475e50。精确字号、留白、字距与对齐见下列规则。

```css
*{box-sizing:border-box}body{margin:0;min-height:100svh;background:#d9e3da;color:#132721;--a:#8b301e;--s:#475e50;font:clamp(15px,2.4vmin,26px)/1.45 serif;padding:9vh 8vw;display:block;line-height:1.8}span,b{margin-right:1.6em}.t1{font:bold 1.5em monospace}.t6{color:var(--a)}.t7{color:var(--s)}.t2,.t3{display:block;font-size:8vmin;margin:0;line-height:1.3}.t2{margin-top:24vh}.t3{font-size:5vmin;color:var(--s)}.t4{font:900 10vmin monospace;margin-right:.3em;color:var(--a)}.t5{font-size:10vmin}
```

## J　从地下楼层反查地表入口

延续时保留上述阅读关系及次序：B2、电气室、西北侧地下车库、未来综合医院、F5、河津、高风险、建议组队。主字族 monospace。底色 #0b0c0c，主文 #f7f7ed，重点 #f99b5f，次要 #9cb3b8。精确字号、留白、字距与对齐见下列规则。

```css
*{box-sizing:border-box}body{margin:0;min-height:100svh;background:#0b0c0c;color:#f7f7ed;--a:#f99b5f;--s:#9cb3b8;font:clamp(15px,2.4vmin,26px)/1.45 monospace;display:flex;flex-direction:column;text-align:right;align-items:flex-end;padding:4vh 7vw;gap:1vh}b.t4{font:800 38vmin/.95 sans-serif;letter-spacing:-.065em;color:var(--a)}.t5{font-size:9vmin;letter-spacing:.35em}.t3{color:var(--s)}.t2{margin-top:auto;font-size:4vmin}.t1{font-size:6vmin}.t0,.t6,.t7{align-self:flex-start}
```