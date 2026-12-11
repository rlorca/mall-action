const Flickersoft = {
  step(t, skip, sound) {
    if (t === 60) sound("jingle");
    return skip || t >= 180;
  },
  visible(t, i) {
    return t >= 60 || (t + i) % 2 === 0;
  },
  draw(t, text, rect) {
    [..."FLICKERSOFT"].forEach((l, i) => {
      if (this.visible(t, i))
        text(l, 20 + i * 20, 100, [5, 7, 8, 10, 12, 14, 16][i % 7], 3);
    });
    if (t >= 60) rect(19, 126, 217, 3, 1);
    if (t > 99) text("PRESENTS", 105, 147, 1);
  },
};
