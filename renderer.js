var gl, shaderProgram;
var projectionMatrix, viewMatrix;
var camera, globalTransform;

function startRenderer()
{
    gl = fetchGl(canvas);
    shaderProgram = initShaders(gl, "vertex-shader", "fragment-shader");
    initGl(gl);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    return gl;
}

function fetchGl(canvas)
{
    // make GL viewport match HTML canvas dimensions
    let ctx = canvas.getContext("webgl")
    ctx.viewportWidth = canvas.width;
    ctx.viewportHeight = canvas.height;

    if (!ctx)
        alert("Failed to initialize WebGL.");

    return ctx;
}

function initGl(ctx)
{
    ctx.clearColor(0.0, 0.0, 0.0, 1.0);

    // enable the shader program
    ctx.useProgram(shaderProgram);
    
    // for each uniform, store its location in the shader program
    shaderProgram.modelViewLoc = ctx.getUniformLocation(shaderProgram, "modelView");
    shaderProgram.perspectiveLoc = ctx.getUniformLocation(shaderProgram, "perspective");
    shaderProgram.normalMatrixLoc = ctx.getUniformLocation(shaderProgram, "normalMatrix");
    shaderProgram.viewMatrixLoc = ctx.getUniformLocation(shaderProgram, "viewMatrix");
    shaderProgram.colorLoc = ctx.getUniformLocation(shaderProgram, "color");
    
    // light uniforms
    shaderProgram.lightAmbientLoc = ctx.getUniformLocation(shaderProgram, "lightAmbient");
    shaderProgram.lightDiffuseLoc = ctx.getUniformLocation(shaderProgram, "lightDiffuse");
    shaderProgram.lightSpecularLoc = ctx.getUniformLocation(shaderProgram, "lightSpecular");
    shaderProgram.lightPosLoc = ctx.getUniformLocation(shaderProgram, "lightPos");

    // material uniforms
    shaderProgram.matAmbientLoc = ctx.getUniformLocation(shaderProgram, "matAmbient");
    shaderProgram.matDiffuseLoc = ctx.getUniformLocation(shaderProgram, "matDiffuse");
    shaderProgram.matSpecularLoc = ctx.getUniformLocation(shaderProgram, "matSpecular");
    shaderProgram.matShininessLoc = ctx.getUniformLocation(shaderProgram, "matShininess");
    shaderProgram.matReflectivityLoc = ctx.getUniformLocation(shaderProgram, "matReflectivity");
    shaderProgram.matIsUnlitLoc = ctx.getUniformLocation(shaderProgram, "matIsUnlit");
    shaderProgram.matHasTextureLoc = ctx.getUniformLocation(shaderProgram, "matHasTexture");

    // texture sampler uniforms
    shaderProgram.texSamplerLoc = ctx.getUniformLocation(shaderProgram, "texSampler");
    ctx.uniform1i(shaderProgram.texSamplerLoc, 0);
    shaderProgram.skyboxLoc = ctx.getUniformLocation(shaderProgram, "skybox");
    ctx.uniform1i(shaderProgram.skyboxLoc, 1);

    // for each attribute, store its location in the shader program and enable it
    shaderProgram.vertexPosLoc = ctx.getAttribLocation(shaderProgram, "vertexPos");
    ctx.enableVertexAttribArray(shaderProgram.vertexPosLoc);
    shaderProgram.normalLoc = ctx.getAttribLocation(shaderProgram, "normal");
    ctx.enableVertexAttribArray(shaderProgram.normalLoc);
    shaderProgram.texCoordsLoc = ctx.getAttribLocation(shaderProgram, "texCoords");
    ctx.enableVertexAttribArray(shaderProgram.texCoordsLoc);

    // enable depth test
    gl.enable(gl.DEPTH_TEST);
}

function firstRender()
{
    gl.useProgram(shaderProgram);

    // initialize view and projection transforms
    camera = new Camera(new Vector3(0, 0, 1.5), new Vector3(0, 0, 3), new Vector3(0, 1, 0));
    projectionMatrix = makePerspectiveProjection(0.1, 1000, gl.viewportWidth / gl.viewportHeight, 80);
    gl.uniformMatrix4fv(shaderProgram.perspectiveLoc, false, projectionMatrix.entries);

    // initialize global transform
    globalTransform = makeIdentityMatrix(4);

    render();
}

function render()
{
    // clear
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // update the view transform
    rotateCamera(deltaPitch, deltaYaw, deltaRoll);

    // update view
    viewMatrix = camera.transform;
    gl.uniformMatrix4fv(shaderProgram.viewMatrixLoc, false, viewMatrix.entries);

    // update the global transform
    rotateScene(sceneRotDelta);
    moveScene(new Vector3(deltaX, 0, deltaZ));

    // draw skybox
    scene.skybox.draw(
        gl, shaderProgram, projectionMatrix, makeRotateY(sceneRotDelta).rightMultiply(viewMatrix)
    );

    // update light
    let deltaLightPos = new Vector3(lightDeltaX, lightDeltaY, lightDeltaZ);
    scene.lighting.move(deltaLightPos);
    scene.lighting.bind(gl, globalTransform);

    // draw all the RenderObjects
    scene.root.draw(gl, globalTransform);
    scene.lighting.drawLights(gl, globalTransform);
}

function moveScene(moveVec)
{
    let translate = makeTranslate(moveVec.x, moveVec.y, moveVec.z);
    globalTransform = globalTransform.leftMultiply(translate);
}

function rotateScene(delta)
{
    let rotate = makeRotateY(delta);
    globalTransform = globalTransform.leftMultiply(rotate);
}

function rotateCamera(dx, dy, dz)
{
    if (dx != 0)
    {
        camera.rotateX(dx);
    }
    if (dy != 0)
    {
        camera.rotateY(dy);
    }
    if (dz != 0)
    {
        camera.rotateZ(dz);
    }
}