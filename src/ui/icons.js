// Icones pròpies en traç (quadrícula de 24). Es fan servir als botons i als menús.
const P={
fist:'M6 11V8a2 2 0 0 1 4 0V6a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v6a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-6l3-2h4',
hammer:'M13 4l7 7-3 3-7-7zM11.500 9.500L4 17l3 3 7.500-7.500',chain:'M12 2L7 11h5l-3 11 8-13h-5l3-7z',storm:'M6 12a4 4 0 0 1 1-8 5 5 0 0 1 9 1 3.500 3.500 0 0 1 1 7M12 12l-3 5h4l-2 5',
missiles:'M4 20L14 10M14 10l1-5 5-1-1 5zM4 13l5-5M11 20l5-5',shield:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',gear:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3',
disc:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',charge:'M3 7h7M3 12h5M3 17h7M12 5l8 7-8 7z',cry:'M4 10v4l9 5V5zM16 9a4 4 0 0 1 0 6M18.500 6a8 8 0 0 1 0 12',
portal:'M12 3c4 0 6 4 6 9s-2 9-6 9-6-4-6-9 2-9 6-9zM12 8v8M9 13l3 3 3-3',step:'M5 4v16M19 4v16M8 12h8M13 9l3 3-3 3',clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l4 2',
web:'M12 2v20M3 7l18 10M21 7L3 17M12 7l4 2.500v5L12 17l-4-2.500v-5z',pull:'M3 21L14 10M14 10h-5M14 10v5M17 3a4 4 0 1 1 0 8',webbomb:'M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM12 2v4M12 18v4M2 12h4M18 12h4',
swarm:'M12 12h.01M6 7h.01M18 7h.01M6 17h.01M18 17h.01M12 3v3M12 18v3M3 12h3M18 12h3M9 9l6 6M15 9l-6 6',absorb:'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3 3l5 5M21 3l-5 5M3 21l5-5M21 21l-5-5M8 5v3H5M16 5v3h3M8 19v-3H5M16 19v-3h3',star:'M12 2l3 7 7 .5-5.500 4.500L18 21l-6-4-6 4 1.500-7L2 9.500 9 9z',
arrow:'M4 20L19 5M19 5h-6M19 5v6M4 20v-4M4 20h4',mine:'M5 18h14l-3-5H8zM12 13V8M8 5l4 3 4-3',quiver:'M7 21l3-14h6l-3 14zM11 7l1-4M14 7l2-4',
grab:'M5 13V8M9 12V5M13 12V5M17 13V7M5 13c0 5 3 7 6 7s6-2 6-7M20 4l-3 3',leap:'M4 20h16M7 16C7 8 17 8 17 16M17 16l-3-2M17 16l2-3M12 4v3',morph:'M4 12a8 8 0 0 1 14-5M20 12a8 8 0 0 1-14 5M18 3v4h-4M6 21v-4h4',
claws:'M6 3c1 7 0 12-3 18M12 3c1 7 0 12-3 18M18 3c1 7 0 12-3 18',cloak:'M3 12s3-6 9-6 9 6 9 6-3 6-9 6-9-6-9-6zM4 20L20 4',pulse:'M2 12h5l2-6 4 12 2-6h7',
dodge:'M4 12h12M12 7l5 5-5 5M4 7h4M4 17h4',jump:'M12 20V6M6 11l6-6 6 6',fly:'M12 21V9M7 12l5-5 5 5M7 6l5-4 5 4',swap:'M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4',combo:'M7 12a4 4 0 1 0 0 .01M17 12a4 4 0 1 0 0 .01M11 12h2',
pause:'M8 5v14M16 5v14',lock:'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',check:'M5 13l4 4L19 7',back:'M15 5l-7 7 7 7',map:'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',people:'M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2 20c0-4 3-6 7-6s7 2 7 6M16 4a3.500 3.500 0 0 1 0 7M18 14c3 .5 4 3 4 6',book:'M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4zM20 4h-5a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h5z',
target:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 1v6M12 17v6M1 12h6M17 12h6',flag:'M5 22V3M5 4h13l-3 4 3 4H5'};
export const ico=(n,s='')=>`<svg viewBox="0 0 24 24" class="i ${s}" aria-hidden="true"><path d="${P[n]||P.star}"/></svg>`;
export const SKI={voltar:['chain','hammer','storm'],nexar:['missiles','shield','gear'],aegis:['disc','charge','cry'],arcan:['portal','step','clock'],vertex:['web','pull','webbomb'],solara:['swarm','absorb','star'],hawker:['arrow','mine','quiver'],ragnor:['grab','leap','morph'],noxar:['claws','cloak','pulse']};
export const SIG={voltar:'chain',nexar:'target',aegis:'shield',arcan:'portal',vertex:'web',solara:'star',hawker:'arrow',ragnor:'fist',noxar:'claws'};
