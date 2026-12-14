# Motion libraries

Vendored runtime files are version-pinned and served locally to preserve the
site's existing Content Security Policy. The new snow shaders and motion
integration are original portfolio code.

| Library | Version / upstream | License |
| --- | --- | --- |
| Lenis | [1.3.17](https://github.com/darkroomengineering/lenis/tree/v1.3.17) | MIT; see lenis-LICENSE.txt |
| GSAP and ScrollTrigger | [3.13.0](https://github.com/greensock/GSAP/tree/3.13.0) | [GSAP Standard License](https://gsap.com/standard-license); original notices retained in minified files |
| Vanta.js core | [0.5.24, commit f8b3519](https://github.com/tengbao/vanta/tree/f8b351906688b56f0fc744e53bde81fc3c56f150) | MIT; see vanta/LICENSE.md. The unused Number.prototype extension in helpers.js was removed. |
| Three.js | [r134](https://github.com/mrdoob/three.js/tree/r134) | MIT; see three-LICENSE.txt |

The site's small, purpose-built click feedback is inspired by
[React Bits ClickSpark](https://github.com/DavidHDev/react-bits/tree/main/src/content/Animations/ClickSpark).
It is implemented in the static portfolio's own motion layer rather than distributing
React Bits as a reusable component or adding a React runtime.
