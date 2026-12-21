// Default to software rendering for repeatable captures. Exercise a second
// implementation on Linux with BH_CHROME_GPU=1 and a working OpenGL driver.
'use strict';
module.exports=[
  ...(process.env.BH_CHROME_GPU==='1' ?
    ['--enable-gpu','--use-angle=gl'] : ['--use-angle=swiftshader','--enable-unsafe-swiftshader']),
  '--disable-dev-shm-usage'
];
