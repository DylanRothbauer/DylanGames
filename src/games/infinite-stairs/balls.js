export const balls = [
  { id: "mint", title: "Mint Swirl", price: 250 },
  { id: "voltage", title: "High Voltage", price: 500 },
  { id: "cosmos", title: "Cosmic Orbit", price: 850 },
  { id: "soccer", title: "Soccer Ball", price: 300 },
  { id: "hoops", title: "Basketball", price: 350 },
  { id: "melon", title: "Watermelon", price: 450 },
  { id: "eight", title: "Eight Ball", price: 500 },
  { id: "disco", title: "Disco Ball", price: 750 },
  { id: "puffer", title: "Pokey Puffer", price: 900 },
  { id: "lava", title: "Lava Core", price: 1200 },
  { id: "void", title: "Black Hole", price: 1750 },
  { id: "globe", title: "Golden Globe", price: 2500 },
].map((item) => ({ ...item, slot: "ball", category: "Ball" }));

export const environments = [
  {
    id: "tropic",
    title: "Tropical Paradise",
    price: 500,
    palette: "138cdc 88f5f7 fff2a6 22bc99 065577 b0ffde",
  },
  {
    id: "candy",
    title: "Candy Kingdom",
    price: 750,
    palette: "a58dfa ffaccd fffae5 cd7654 662c50 ffc8ee",
  },
  {
    id: "frost",
    title: "Frozen Peaks",
    price: 850,
    palette: "29539f 88dffa e3ffff a6eaff 286ab7 ffffff",
  },
  {
    id: "egypt",
    title: "Ancient Egypt",
    price: 1000,
    palette: "ed7348 ffd780 fff2be e49548 944632 ffe58a",
  },
  {
    id: "city",
    title: "Neon City",
    price: 1250,
    palette: "130e44 722bb9 ff578f 46229a 170f4b 10ffe2",
  },
  {
    id: "reef",
    title: "Underwater",
    price: 1500,
    palette: "40dedc 047fa8 132960 228d9c 15386d ff9d99",
  },
  {
    id: "volcano",
    title: "Volcano",
    price: 1750,
    palette: "271837 a92f34 ff9d27 692f40 1b1530 ff6a17",
  },
  {
    id: "space",
    title: "Outer Space",
    price: 2000,
    palette: "070f35 31216e 8c5ed2 605695 221c54 bd9dff",
  },
  {
    id: "heaven",
    title: "Heaven",
    price: 2500,
    palette: "539eef b5eaff fff8ce fffcee 969dca ffd557",
  },
  {
    id: "grid",
    title: "Cyber Grid",
    price: 3000,
    palette: "130a33 370765 f34ca9 292055 090821 28ffef",
  },
].map((item) => ({
  ...item,
  slot: "environment",
  category: "Environment",
  colors: item.palette.split(" ").map((hex) => "#" + hex),
}));
