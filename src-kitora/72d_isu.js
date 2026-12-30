/* 三日月のいすを、かぐ */
{ const h0 = Hub.tick; Hub.tick = dt => { h0?.(dt); if (G.keiko || nearAct) return; if (Dx(HX - 13.4, -21.6) < 2.1) nearAct = ['三日月の、いすを、かぐ', async () => { cutOn(); dog.sniff = 1.4; await play([['', '月読の、いすだ。ひんやりして、すこし、夜のにおいがする'], ['', '(……ここにすわって、千三百年、夜を、待っていたらしい)']]); cutOff(); }]; }; }
