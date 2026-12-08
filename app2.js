const { mat4, glMatrix: glMatrixCommon } = glMatrix;

var vertexshaderText = [
  'precision mediump float;',
  '',
  'attribute vec3 vertPosition;',
  'attribute vec3 vertColor;',
  'varying vec3 fragColor;', 
  'uniform mat4 mWorld;',
  'uniform mat4 mView;',
  'uniform mat4 mProj;',
  '',
  'void main() {',
    '  fragColor = vertColor;',
  'gl_Position = mProj * mView * mWorld * vec4(vertPosition, 1.0);',
  '}'
].join("\n");

var fragmentShaderText = [
  'precision mediump float;',
  '',
  'varying vec3 fragColor;', 
  'void main(){',
  '  gl_FragColor = vec4(fragColor, 1.0);',
  '}'
].join("\n");

var initDemo = function() {
  console.log("this is working");
  var canvas = document.getElementById("myCanvas2");
  var gl = canvas.getContext("webgl") || canvas.getContext("experimental-webgl");

  if (!gl) {
    alert("Your browser does not support WebGL.");
    return;
  }

//sets background color
  gl.clearColor(0.5, 0.0, 0.5, 1.0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.frontFace(gl.CCW);
  gl.cullFace(gl.BACK);


  // Creates shaders
  var vertexshader = gl.createShader(gl.VERTEX_SHADER);
  var fragmentShader = gl.createShader(gl.FRAGMENT_SHADER);

  gl.shaderSource(vertexshader, vertexshaderText);
  gl.shaderSource(fragmentShader, fragmentShaderText);

  // Compile and check Vertex Shader
  gl.compileShader(vertexshader);
  if (!gl.getShaderParameter(vertexshader, gl.COMPILE_STATUS)){
    console.error('ERROR compiling vertex shader', gl.getShaderInfoLog(vertexshader));
    return;
  }

  // Compile and check Fragment Shader
  gl.compileShader(fragmentShader);
  if (!gl.getShaderParameter(fragmentShader, gl.COMPILE_STATUS)){
    console.error('ERROR compiling fragment shader', gl.getShaderInfoLog(fragmentShader));
    return;
  }

  var program = gl.createProgram();
  gl.attachShader(program, vertexshader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  
  
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)){
    console.error('ERROR linking program', gl.getProgramInfoLog(program));
    return;
  }

  
  gl.validateProgram(program);
  
 
  if (!gl.getProgramParameter(program, gl.VALIDATE_STATUS)) {
    console.error('ERROR Validating program ', gl.getProgramInfoLog(program));
    return;
  }

  
  var boxVertices = 
[ // X, Y, Z           R, G, B
	// Top
	-1.0, 1.0, -1.0,   0.0, 0.0, 0.5,
	-1.0, 1.0, 1.0,    0.0, 0.0, 0.5,
	1.0, 1.0, 1.0,     0.0, 0.0, 0.5,
	1.0, 1.0, -1.0,    0.0, 0.0, 0.5,

	// Left
	-1.0, 1.0, 1.0,    0.0, 0.0, 0.5,
	-1.0, -1.0, 1.0,   0.0, 0.0, 0.5,
	-1.0, -1.0, -1.0,  0.0, 0.0, 0.5,
	-1.0, 1.0, -1.0,   0.0, 0.0, 0.5,

	// Right
	1.0, 1.0, 1.0,    0.0, 0.0, 0.75,
	1.0, -1.0, 1.0,   0.0, 0.0, 0.75,
	1.0, -1.0, -1.0,  0.0, 0.0, 0.75,
	1.0, 1.0, -1.0,   0.0, 0.0, 0.75,

	// Front
	1.0, 1.0, 1.0,    0.0, 0.0, 0.35,
	1.0, -1.0, 1.0,   0.0, 0.0, 0.35,
	-1.0, -1.0, 1.0,  0.0, 0.0, 0.35,
	-1.0, 1.0, 1.0,   0.0, 0.0, 0.35,

	// Back
	1.0, 1.0, -1.0,    0.0, 0.0, 0.15,
	1.0, -1.0, -1.0,   0.0, 0.0, 0.15,
	-1.0, -1.0, -1.0,  0.0, 0.0, 0.15,
	-1.0, 1.0, -1.0,   0.0, 0.0, 0.15,

	// Bottom
	-1.0, -1.0, -1.0,   0.0, 0.0, 1.0,
	-1.0, -1.0, 1.0,    0.0, 0.0, 1.0,
	1.0, -1.0, 1.0,     0.0, 0.0, 1.0,
	1.0, -1.0, -1.0,    0.0, 0.0, 1.0,
];

var boxIndices =
[
	// Top
	0, 1, 2,
	0, 2, 3,

	// Left
	5, 4, 6,
	6, 4, 7,

	// Right
	8, 9, 10,
	8, 10, 11,

	// Front
	13, 12, 14,
	15, 14, 12,

	// Back
	16, 17, 18,
	16, 18, 19,

	// Bottom
	21, 20, 22,
	22, 20, 23
];


  var boxVertexBufferObject = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, boxVertexBufferObject);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(boxVertices), gl.STATIC_DRAW);

  var boxIndexBufferObject = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, boxIndexBufferObject);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(boxIndices), gl.STATIC_DRAW);

  var positionAttributeLocation = gl.getAttribLocation(program, "vertPosition");
  var colorAttributeLocation = gl.getAttribLocation(program, "vertColor");
  gl.vertexAttribPointer(
    positionAttributeLocation, // attribute location
    3, // number of elements per attribute
    gl.FLOAT, // type of elements
    gl.FALSE,
    6 * Float32Array.BYTES_PER_ELEMENT, // size of individual vertex
    0 // offset from the beginning of each vertex to this attribute  
  );
  gl.vertexAttribPointer(
    colorAttributeLocation, 
    3, // number of elements per attribute
    gl.FLOAT, // type of elements
    gl.FALSE,
    6 * Float32Array.BYTES_PER_ELEMENT, // size of individual vertex
    3 * Float32Array.BYTES_PER_ELEMENT// offset from the beginning of each vertex to this attribute
  );
  gl.enableVertexAttribArray(positionAttributeLocation);
  gl.enableVertexAttribArray(colorAttributeLocation);

  // tell webGL which program to use and it should be active
    gl.useProgram(program);

  var matWorldUniformLocation = gl.getUniformLocation(program, "mWorld");
  var matViewUniformLocation = gl.getUniformLocation(program, "mView");
  var matProjUniformLocation = gl.getUniformLocation(program, "mProj");

  var projectionMatrix = new Float32Array(16);
  var viewMatrix = new Float32Array(16);
  var worldMatrix = new Float32Array(16);
  mat4.identity(worldMatrix);
  mat4.lookAt(viewMatrix, [0, 0, -10], [0, 0, 0], [0, 1, 0]);//this is the camra [camra position], [where it is looking], [up vector/ what is up]
  mat4.perspective(projectionMatrix, glMatrixCommon.toRadian(45), canvas.width / canvas.height, 0.1, 1000.0);


  gl.uniformMatrix4fv(matWorldUniformLocation, gl.FALSE, worldMatrix);
  gl.uniformMatrix4fv(matViewUniformLocation, gl.FALSE, viewMatrix);
  gl.uniformMatrix4fv(matProjUniformLocation, gl.FALSE, projectionMatrix);

  var xRotationMatrix = new Float32Array(16);
  var yRotationMatrix = new Float32Array(16);

  //
  // main render loop
  //
  var identityMatrix = new Float32Array(16);
  mat4.identity(identityMatrix);
  var angle = 0;
  var loop = function() {
    var angle = performance.now() / 1000 / 6 * 2 * Math.PI;
    mat4.rotate(yRotationMatrix, identityMatrix, angle, [0, 1, 0]);
    mat4.rotate(xRotationMatrix, identityMatrix, angle / 3, [1, 0, 0]);
    mat4.multiply(worldMatrix, yRotationMatrix, xRotationMatrix);
    gl.uniformMatrix4fv(matWorldUniformLocation, gl.FALSE, worldMatrix);

    gl.clearColor(0.2,0.2,0.2,1.0);
    gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES, boxIndices.length, gl.UNSIGNED_SHORT, 0);

    requestAnimationFrame(loop);
};
requestAnimationFrame(loop);
  

};
