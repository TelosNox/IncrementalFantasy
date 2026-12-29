<script lang="ts">
  // The picture of a node: a sprite, or something drawn right here. Works in the page and inside the map.
  import { art } from '../journey/draw'

  /** People have a sprite of their own. */
  const PEOPLE: Record<string, string> = { clerk: 'caffiend', banana: 'choco_milk', mint: 'choco_mint', mouthwash: 'choco_mouthwash', egg1: 'egg', egg2: 'egg' }
  let { name, x, y, size = 36 }: { name: string; x?: number; y?: number; size?: number } = $props()
</script>

<svg {x} {y} width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
  {#if name === 'reactor'}
    <path d="M9 36V13l4-5h14l4 5v23z" fill="#41566b" /><path d="M13 32V15h14v17z" fill="#1c3a2c" /><path d="M13 32V22q3.500-3 7 0t7 0v10z" fill="#6ee7a0" />
    <path d="M15 5h10v3H15zM6 34h28v4H6z" fill="#7690aa" /><circle cx="17" cy="27" r="1.500" fill="#d9ffe8" /><circle cx="22" cy="24" r="1" fill="#d9ffe8" />
  {:else if name === 'bar_sign'}
    <path d="M9 12h18v23H9z" fill="#e9a23c" /><path d="M27 17h5v11h-5v-3h2v-5h-2z" fill="#c9d3e2" /><path d="M7 7q4-4 8-1 4-4 8 0 5-2 6 3-1 4-5 3H11q-5 0-4-5z" fill="#fff6e2" /><path d="M13 17h2v14h-2zM20 17h2v14h-2z" fill="#c67f22" />
  {:else if name === 'ladder'}
    <path d="M10 3h4v35h-4zM26 3h4v35h-4z" fill="#c98b5a" /><path d="M13 8h14v3H13zM13 15h14v3H13zM13 22h14v3H13zM13 29h14v3H13z" fill="#e8b27d" />
  {:else if name === 'suit'}
    <circle cx="20" cy="16" r="13" fill="#d99a3a" /><circle cx="20" cy="16" r="8" fill="#23394d" /><path d="M15 13q3-4 7-3-5 2-6 6z" fill="#9fd4ff" /><path d="M8 28h24v9H8z" fill="#b97d28" /><path d="M31 8h4v14h-3z" fill="#6d8296" />
  {:else if name === 'steps'}
    <path d="M4 36v-6h8v-6h8v-6h8v-6h8v24z" fill="#8d9ab5" /><path d="M4 30h8v2H4zM12 24h8v2h-8zM20 18h8v2h-8zM28 12h8v2h-8z" fill="#cfd8ea" />
  {:else if name === 'pigeon'}
    <path d="M9 22q0-10 10-11 3-6 9-5 5 1 5 6l4 2-4 2q0 12-12 14L6 33z" fill="#aab6c9" /><path d="M11 22q8-6 14 0-4 8-12 6z" fill="#7d8ba3" /><circle cx="29" cy="11" r="1.500" fill="#1c1531" /><path d="M20 30v7M25 29v7" stroke="#e98d5a" stroke-width="2" />
  {:else if name === 'laundry'}
    <path d="M1 8q19 7 38 0" stroke="#cbbcf0" stroke-width="2" fill="none" /><path d="M6 11l5-1 3 2 4 0 4 4-3 3v13H8V19l-4-2z" fill="#6fa8ff" /><path d="M25 12h10l1 20h-4l-2-12-2 12h-4z" fill="#ff9b8a" />
  {:else if name === 'boat'}
    <path d="M3 25h34l-6 10H9z" fill="#a8683c" /><path d="M3 25h34l-1.500 3h-31z" fill="#d79a62" /><path d="M9 12h22v3H9z" fill="#ff7f6a" /><path d="M10 15h20v10H10z" fill="#4a3566" /><path d="M13 18h6v7h-6zM22 18h5v4h-5z" fill="#ffd15c" /><path d="M0 35q5-3 10 0t10 0 10 0 10 0v4H0z" fill="#4f93c4" />
  {:else if name === 'catwalk'}
    <path d="M0 22h40v4H0z" fill="#8fa6c4" /><path d="M2 12h36v2H2z" fill="#6d819e" /><path d="M4 12v10M14 12v10M25 12v10M36 12v10" stroke="#6d819e" stroke-width="2" /><path d="M6 26l5 12M34 26l-5 12M20 26v5" stroke="#56687f" stroke-width="2" /><path d="M17 22h6v9l-3-3z" fill="#171029" />
  {:else if name === 'planks'}
    <path d="M3 27l28-9 6 5-28 10z" fill="#e8b27d" /><path d="M3 27l6 6v4l-6-6z" fill="#8a5a34" /><path d="M9 33l28-10v4L9 37z" fill="#b97d48" /><path d="M4 15l27-10 6 4L10 20z" fill="#f0c493" /><path d="M4 15l6 5v4l-6-5z" fill="#8a5a34" /><path d="M10 20L37 9v4L10 24z" fill="#c98b5a" />
  {:else if name === 'cart'}
    <path d="M7 11h24l-3 14H10z" fill="#c98b5a" /><path d="M7 11h24l-.7 3.500H7.700z" fill="#e8b27d" /><path d="M31 13l7-8" stroke="#c9d3e2" stroke-width="3" /><circle cx="14" cy="31" r="5.500" fill="#1c1531" stroke="#c9d3e2" stroke-width="2.500" /><circle cx="26" cy="31" r="5.500" fill="#1c1531" stroke="#c9d3e2" stroke-width="2.500" />
  {:else if name === 'dishes'}
    <path d="M4 27h32l-4 10H8z" fill="#6d8bb5" /><ellipse cx="17" cy="22" rx="12" ry="5" fill="#eef3fa" /><ellipse cx="22" cy="16" rx="12" ry="5" fill="#cfd8ea" /><ellipse cx="17" cy="10" rx="12" ry="5" fill="#eef3fa" /><ellipse cx="17" cy="10" rx="6" ry="2" fill="#aab6c9" /><circle cx="33" cy="25" r="3" fill="#bfe6ff" /><circle cx="29" cy="28" r="2" fill="#bfe6ff" />
  {:else if name === 'queue'}
    <circle cx="9" cy="12" r="5" fill="#ffc861" /><path d="M3 34V22q6-5 12 0v12z" fill="#ff7f6a" /><circle cx="21" cy="14" r="4.500" fill="#e9b48a" /><path d="M15.500 34V23q5.500-5 11 0v11z" fill="#6fa8ff" /><circle cx="32" cy="16" r="4" fill="#c9966b" /><path d="M27.500 34V24q4.500-4 9 0v10z" fill="#6ee7a0" />
  {:else if name === 'pipes'}
    <path d="M2 8h22v8H2z" fill="#7690aa" /><path d="M24 8h8v24h-8z" fill="#8fa6c4" /><path d="M22 6h4v12h-4zM22 28h12v5H22z" fill="#c9d3e2" /><path d="M2 10h22v2H2zM26 16h2v12h-2z" fill="#c3d4e8" /><path d="M10 16v8M10 28v2" stroke="#6ee7a0" stroke-width="3" />
  {:else if name === 'flower'}
    <path d="M4 32h32v6H4z" fill="#8a5a34" /><path d="M12 32V18M27 32V21" stroke="#5cc98c" stroke-width="3" /><path d="M12 7a4 4 0 0 1 4 4 4 4 0 0 1 0 6 4 4 0 0 1-8 0 4 4 0 0 1 0-6 4 4 0 0 1 4-4z" fill="#ffb4d0" /><circle cx="12" cy="14" r="2.500" fill="#ffe08a" /><path d="M27 12a3.500 3.500 0 0 1 3.500 3.500 3.500 3.500 0 0 1 0 5 3.500 3.500 0 0 1-7 0 3.500 3.500 0 0 1 0-5A3.500 3.500 0 0 1 27 12z" fill="#ffe08a" /><circle cx="27" cy="18" r="2" fill="#ff9b8a" />
  {:else if name === 'drain'}
    <path d="M3 3h34v24H3z" fill="#6d719c" /><path d="M3 9h34v2H3zM3 18h34v2H3zM12 3v6M27 3v6M7 11v7M33 11v7" fill="#565a82" stroke="#565a82" stroke-width="2" /><circle cx="20" cy="16" r="11" fill="#aab6c9" /><circle cx="20" cy="16" r="8" fill="#120d22" /><path d="M13 18h14v12H13z" fill="#4f93c4" /><path d="M0 29q5-3 10 0t10 0 10 0 10 0v9H0z" fill="#4f93c4" /><path d="M16 20v9M22 20v9" stroke="#bfe6ff" stroke-width="2" /><path d="M3 33q4-2 8 0M24 34q4-2 8 0" stroke="#bfe6ff" stroke-width="2" fill="none" />
  {:else if name === 'window'}
    <path d="M9 4h22v27H9z" fill="#c9d3e2" /><path d="M12 7h16v21H12z" fill="#120d22" /><path d="M12 7h16v21z" fill="#2a3f6b" /><path d="M9 7L1 11v22l8-5zM31 7l8 4v22l-8-5z" fill="#8fd0ff" /><path d="M9 7L1 11v22l8-5zM31 7l8 4v22l-8-5z" fill="none" stroke="#eef3fa" stroke-width="2" /><path d="M6 31h28v5H6z" fill="#eef3fa" />
  {:else if name === 'anchor'}
    <circle cx="20" cy="8" r="4.500" fill="none" stroke="#c9d3e2" stroke-width="3" /><path d="M20 12v24M11 17h18" stroke="#c9d3e2" stroke-width="4" /><path d="M5 24q2 12 15 12t15-12" stroke="#c9d3e2" stroke-width="4" fill="none" /><path d="M1 28l4-8 6 6zM39 28l-4-8-6 6z" fill="#c9d3e2" />
  {:else if name === 'lift'}
    <path d="M6 3h28v34H6z" fill="#56687f" /><path d="M10 10h9v27h-9zM21 10h9v27h-9z" fill="#aab6c9" /><path d="M14 4.500l3 3.500h-6zM26 8l-3-3.500h6z" fill="#ffd15c" />
  {:else if name === 'badge'}
    <path d="M14 1l6 10 6-10" stroke="#ff7f6a" stroke-width="3" fill="none" /><path d="M7 11h26v26H7z" fill="#eef3fa" /><path d="M7 11h26v6H7z" fill="#5d86d0" /><circle cx="15" cy="24" r="4" fill="#e9b48a" /><path d="M10 34q5-8 10 0z" fill="#6d8bb5" /><path d="M22 22h8v2h-8zM22 27h8v2h-8zM22 32h5v2h-5z" fill="#8d9ab5" />
  {:else if name === 'express'}
    <path d="M6 3h28v34H6z" fill="#a8792f" /><path d="M6 3h28v3H6z" fill="#ffd98a" /><path d="M10 10h9v27h-9zM21 10h9v27h-9z" fill="#ffe6a3" /><path d="M12 12h5v23h-5zM23 12h5v23h-5z" fill="#d9a94a" /><path d="M20 0l2 4 4 .5-3 3 1 4-4-2-4 2 1-4-3-3 4-.5z" fill="#ff7f6a" />
  {:else if name === 'meeting'}
    <path d="M2 23h36v5H2z" fill="#8a5a34" /><path d="M2 21h36v3H2z" fill="#c98b5a" /><path d="M6 28h4v9H6zM30 28h4v9h-4z" fill="#8a5a34" /><circle cx="8" cy="9" r="4" fill="#e9b48a" /><circle cx="20" cy="7" r="4" fill="#c9966b" /><circle cx="32" cy="9" r="4" fill="#ffd9b0" /><path d="M2 21v-4q6-7 12 0v4zM14 21v-6q6-6 12 0v6zM26 21v-4q6-7 12 0v4z" fill="#41566b" /><path d="M7 15h2v6H7zM19 13h2v8h-2zM31 15h2v6h-2z" fill="#ff7f6a" />
  {:else if name === 'gondola'}
    <path d="M7 0v22M33 0v22" stroke="#c9d3e2" stroke-width="2" /><path d="M3 22h34v13H3z" fill="#56687f" /><path d="M3 22h34v3H3z" fill="#c9d3e2" /><circle cx="15" cy="10" r="4" fill="#e9b48a" /><path d="M9 22v-5q6-5 12 0v5z" fill="#ffc861" /><path d="M21 16l9-9" stroke="#8a5a34" stroke-width="2" /><path d="M25 4l8 7-2 2-8-7z" fill="#8fd0ff" /><path d="M24 27h8v5h-8z" fill="#8fd0ff" />
  {:else if name === 'fountain'}
    <path d="M4 27h32l-3 9H7z" fill="#8d9ab5" /><path d="M4 27h32v3H4z" fill="#cfd8ea" /><path d="M17 17h6v11h-6z" fill="#7d8ba3" /><path d="M11 15h18l-3 4H14z" fill="#cfd8ea" /><path d="M20 4q-9 2-10 13M20 4q9 2 10 13M20 3v11" stroke="#8fd0ff" stroke-width="2.500" fill="none" />
  {:else if name === 'opener'}
    <path d="M17 18l12 15q2 4-2 5-3 1-5-3L12 20z" fill="#ff7f6a" /><path d="M8 4q8-3 13 4l-2 11-8 2Q3 14 8 4z" fill="#c9d3e2" /><circle cx="13" cy="12" r="4" fill="#56687f" /><path d="M20 6l9-2-2 8z" fill="#eef3fa" />
  {:else if name === 'sandwich'}
    <path d="M4 14q16-14 32 0v3H4z" fill="#d99a3a" /><path d="M3 17h34v4H3z" fill="#7ccf6a" /><path d="M5 21h30v4H5z" fill="#ff7f6a" /><path d="M4 25h32v5q-16 5-32 0z" fill="#c67f22" /><path d="M20 1v9" stroke="#eef3fa" stroke-width="2" />
  {:else if name === 'door'}
    <path d="M4 38V6h32v32z" fill="#4a3f6b" /><path d="M10 38V12h20v26z" fill="#6ee7a0" /><path d="M10 12l12 5v26l-12-5z" fill="#8a5a34" /><circle cx="19" cy="27" r="1.800" fill="#ffd15c" /><path d="M14 2h12v5H14z" fill="#ff7f6a" />
  {:else if name === 'wheat'}
    <path d="M10 38V12M20 38V8M30 38V13" stroke="#c79a3c" stroke-width="3" /><path d="M10 6l4 6-4 5-4-5zM20 2l4 6-4 5-4-5zM30 7l4 6-4 5-4-5zM6 15l4 5v5l-5-5zM14 15l-4 5v5l5-5zM16 11l4 5v5l-5-5zM24 11l-4 5v5l5-5zM26 16l4 5v5l-5-5zM34 16l-4 5v5l5-5z" fill="#ffd977" />
  {:else if name === 'encore'}
    <path d="M3 5h22v15H13l-6 6v-6H3z" fill="#eef3fa" /><path d="M11 9q3-3 6 0 1 3-3 4v2M14 17v1.500" stroke="#5d4aa0" stroke-width="2.500" fill="none" /><path d="M20 23h17v11h-3v5l-5-5h-9z" fill="#ffc861" /><path d="M25 28h2v2h-2zM29 28h2v2h-2zM33 28h2v2h-2z" fill="#5d4a20" />
  {:else if name === 'road'}
    <path d="M14 4h12l12 34H2z" fill="#a8895a" /><path d="M19 6h2l.6 6h-3.200zM18.200 15h3.600l.7 7h-5zM17.300 25h5.400l1 10h-7.400z" fill="#ffe9b0" />
  {:else if name === 'goat'}
    <path d="M8 38l5-14h15l3 14h-4l-3-8H15l-3 8z" fill="#cfd8ea" /><path d="M24 14q10-2 11 6l-3 6H20l-8-2q-4-6 3-9z" fill="#eef3fa" /><path d="M27 14q-6-10-14-8 6 2 8 9zM31 13q0-9-6-12 2 7 2 12z" fill="#b98a58" /><circle cx="30" cy="18" r="1.500" fill="#1c1531" /><path d="M31 25l2 7 2-7z" fill="#aab6c9" />
  {:else if name === 'lamp'}
    <path d="M14 6q6-8 12 0" stroke="#c9d3e2" stroke-width="3" fill="none" /><path d="M11 8h18v5H11zM10 33h20v5H10z" fill="#8a5a34" /><path d="M12 13h16v20H12z" fill="#ffe08a" /><path d="M20 17q6 7 0 13-6-6 0-13z" fill="#ff9b45" /><path d="M12 13v20M28 13v20" stroke="#c98b5a" stroke-width="2.500" />
  {:else if name === 'ore'}
    <path d="M3 32L9 17l11-7 13 6 5 16-9 6H11z" fill="#6d719c" /><path d="M9 17l11-7 3 11-9 4zM23 21l10-5 5 16-10-2z" fill="#8d92c0" /><path d="M14 27l4-3 3 4-4 4zM26 23l4 1-1 5-4-1zM18 14l3 1-1 4-3-1z" fill="#7ff0ff" />
  {:else if name === 'stones'}
    <path d="M0 20q5-3 10 0t10 0 10 0 10 0v18H0z" fill="#4f93c4" /><ellipse cx="10" cy="30" rx="8" ry="4" fill="#8d9ab5" /><ellipse cx="23" cy="24" rx="7" ry="3.500" fill="#aab6c9" /><ellipse cx="33" cy="18" rx="6" ry="3" fill="#cfd8ea" />
  {:else if name === 'sign'}
    <path d="M18 6h4v32h-4z" fill="#8a5a34" /><path d="M6 8h22l6 5-6 5H6zM34 20H14l-6 5 6 5h20z" fill="#e8b27d" /><path d="M10 12h13v2H10zM17 24h13v2H17z" fill="#8a5a34" />
  {:else if name === 'tree'}
    <path d="M20 2l11 13h-5l8 10h-6l7 8H5l7-8H6l8-10H9z" fill="#2f8f52" /><path d="M20 2l11 13h-5l8 10h-6l7 8H20z" fill="#1f7040" /><path d="M17 33h6v6h-6z" fill="#8a5a34" />
  {:else if name === 'dolphin'}
    <path d="M4 28Q8 8 26 9l8-5-2 8q5 3 6 8l-9-3q0 9-12 11z" fill="#6fa8ff" /><path d="M8 27q8-9 20-10 0 8-11 10z" fill="#dbe9ff" /><circle cx="31" cy="14.500" r="1.500" fill="#1c1531" /><path d="M4 28l-3 6 7-3 3 5 1-8z" fill="#5587dd" /><path d="M0 34q5-3 10 0t10 0 10 0 10 0v5H0z" fill="#4f93c4" />
  {:else if name === 'flag'}
    <path d="M7 3h3v36H7z" fill="#c9d3e2" /><path d="M10 5q7-4 13 0t13 0v17q-7 4-13 0t-13 0z" fill="#ff7f6a" /><path d="M22 7l1.800 4 4.200.4-3 3 1 4.200-4-2.300-4 2.300 1-4.200-3-3 4.200-.4z" fill="#ffe08a" />
  {:else if name === 'uniform'}
    <path d="M12 5l8 5 8-5 9 6-4 10-4-2v19H11V19l-4 2-4-10z" fill="#5d86d0" /><path d="M12 5l8 5 8-5-3 11h-10z" fill="#eef3fa" /><path d="M20 10l2 3-1 9h-2l-1-9z" fill="#ff7f6a" /><circle cx="16" cy="26" r="1.500" fill="#ffd15c" /><circle cx="16" cy="32" r="1.500" fill="#ffd15c" /><path d="M23 22h5v3h-5z" fill="#ffd15c" />
  {:else if name === 'medal'}
    <path d="M11 2l7 15M29 2l-7 15" stroke="#ff7f6a" stroke-width="6" /><circle cx="20" cy="26" r="12" fill="#ffd15c" /><circle cx="20" cy="26" r="8.500" fill="#d99a3a" /><path d="M20 19l2.200 4.600 5 .6-3.700 3.400 1 5-4.500-2.500-4.500 2.500 1-5-3.700-3.400 5-.6z" fill="#fff2c2" />
  {:else if name === 'crates'}
    <path d="M2 20h17v18H2zM21 20h17v18H21zM11 2h18v17H11z" fill="#c98b5a" /><path d="M2 20l17 18M19 20L2 38M21 20l17 18M38 20L21 38M11 2l18 17M29 2L11 19" stroke="#8a5a34" stroke-width="2.500" /><path d="M2 20h17v18H2zM21 20h17v18H21zM11 2h18v17H11z" fill="none" stroke="#e8b27d" stroke-width="2.500" />
  {:else if name === 'gangway'}
    <path d="M2 34L30 12h9v5h-7L6 38z" fill="#c98b5a" /><path d="M8 29v-9M15 24v-9M22 18V9M29 12V4" stroke="#c9d3e2" stroke-width="2" /><path d="M6 19L31 2" stroke="#c9d3e2" stroke-width="2.500" /><path d="M0 36q5-3 10 0t10 0 10 0 10 0v4H0z" fill="#4f93c4" />
  {:else if name === 'gull'}
    <path d="M2 12q9-6 16 5 3-1 5 0Q28 4 39 6q-8 4-10 13-3 9-13 8L8 31l3-8Q8 14 2 12z" fill="#eef3fa" /><path d="M2 12q9-6 16 5l-5 5Q9 14 2 12zM39 6Q28 4 23 17l5 3Q31 10 39 6z" fill="#aab6c9" /><circle cx="22" cy="20" r="1.400" fill="#1c1531" /><path d="M25 21l7 2-7 2z" fill="#ff9b45" />
  {:else if name === 'engine'}
    <path d="M4 16h26v20H4z" fill="#56687f" /><path d="M8 6h7v10H8zM19 2h7v14h-7z" fill="#8fa6c4" /><path d="M4 16h26v4H4z" fill="#8fa6c4" /><circle cx="30" cy="28" r="9" fill="#c9d3e2" /><circle cx="30" cy="28" r="4" fill="#41566b" /><path d="M9 25h11v7H9z" fill="#ff9b45" /><path d="M11 25h2v7h-2zM16 25h2v7h-2z" fill="#56687f" />
  {:else if name === 'porthole'}
    <circle cx="20" cy="20" r="18" fill="#c98b5a" /><circle cx="20" cy="20" r="12.500" fill="#23394d" /><path d="M8 23q6-4 12 0t12-1q-2 9-12 10-9-1-12-9z" fill="#4f93c4" /><path d="M20 8l-3 9 5 3-4 11" stroke="#eef3fa" stroke-width="1.800" fill="none" /><path d="M19 1h2v4h-2zM19 35h2v4h-2zM1 19h4v2H1zM35 19h4v2h-4z" fill="#ffe08a" />
  {:else if name === 'boots'}
    <path d="M8 4h11v20l14 5q5 2 4 7H8z" fill="#a8683c" /><path d="M8 4h11v5H8z" fill="#e8b27d" /><path d="M6 34h32v4H6z" fill="#4a3022" /><path d="M13 13h6M13 18h6M15 23h6" stroke="#ffe08a" stroke-width="2" />
  {:else if name === 'whistle'}
    <path d="M2 14h20q14 0 15 11-1 10-12 10-10 0-11-11H2z" fill="#9fd4ff" /><path d="M2 14h20l2 4H2z" fill="#dbe9ff" /><circle cx="25" cy="25" r="5" fill="#23394d" /><path d="M8 14h5v5H8z" fill="#23394d" /><path d="M27 4l2 5M34 6l-2 5" stroke="#ffd15c" stroke-width="2.500" />
  {:else}
    <image href={art(PEOPLE[name] ?? name)} width="40" height="40" preserveAspectRatio="xMidYMid meet" />
  {/if}
</svg>

<style>
  svg { flex: none; }
  image { image-rendering: pixelated; }
</style>
