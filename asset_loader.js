var numAssets = 0;
var models = new Map();
var textures = new Map();

function loadAllAssets(assetsPath, gl, onFinishedLoading)
{
    let processAssets = function(path, data)
    {
        let modelList = data.models;
        let textureList = data.textures;
        loadAssets(modelList, textureList, gl, onFinishedLoading);
    };
    loadJson(assetsPath, processAssets);
}

function loadScene(scenePath, gl, onFinishedLoading)
{
    let processScene = function(path, data)
    {
        parseScene(data, gl, onFinishedLoading);
        sceneDataField.value = JSON.stringify(data, null, 2);
    };
    loadJson(scenePath, processScene);
}

function loadAssets(modelList, textureList, gl, onFinishedLoading)
{
    numAssets = modelList.length + textureList.length;

    for (let i = 0; i < modelList.length; i++)
    {
        if (modelList[i].includes(".json"))
            loadJsonModel(modelList[i], onFinishedLoading);
        else if (modelList[i].includes(".obj"))
            loadObjModel(modelList[i], onFinishedLoading);
        else
            console.error("Can't recognize the type of model " + modelList[i] + ".");
    }
    for (let i = 0; i < textureList.length; i++)
    {
        loadTexture(textureList[i], gl, onFinishedLoading);
    }
}

// https://stackoverflow.com/questions/19706046/how-to-read-an-external-local-json-file-in-javascript
function loadJson(path, onFinishedLoading)
{
    let rawFile = new XMLHttpRequest();
    rawFile.overrideMimeType("application/json");
    rawFile.open("GET", path, true);
    rawFile.responseType = "json";
    rawFile.onreadystatechange = function()
    {
        if (rawFile.readyState === 4 && rawFile.status === 200)
        {
            onFinishedLoading(path, rawFile.response);
        }
    };
    rawFile.send(null);
}

function loadTexture(path, gl, onFinishedLoading)
{
    let tex = gl.createTexture();
    let image = new Image();
    
    image.onload = function()
    {
        // create texture
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);

        // adjust parameters
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        
        // buffer image data
        gl.texImage2D(
            gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image
        );

        console.log("Loaded " + path + ".");
        textures.set(pathToName(path), tex);

        onAssetLoaded(onFinishedLoading);
    }

    image.src = path;
}

function loadJsonModel(path, onFinishedLoading = function() { return; })
{
    loadJson(
        path, 
        function(path, data)
        {
            console.log("Loaded " + path + ".");
            storeJsonModel(path, data);
            onAssetLoaded(onFinishedLoading);
        }
    );
}

function loadObjModel(path, onFinishedLoading = function() { return; })
{
    let rawFile = new XMLHttpRequest();
    rawFile.open("GET", path, true);
    rawFile.onreadystatechange = function()
    {
        if (rawFile.readyState === 4 && rawFile.status === 200)
        {
            console.log("Loaded " + path + ".");
            storeObjModel(path, rawFile.response);
            onAssetLoaded(onFinishedLoading);
        }
    };
    rawFile.send(null);
}

function storeObjModel(path, data)
{
    let positions = new Array();
    let normals = new Array();
    let texCoords = new Array();
    let indices = new Array();

    data = data.split('\n');

    for (let i = 0; i < data.length; i++)
    {
        let line = data[i].trim().split(" ").filter((param) => param.length > 0);

        switch (line[0])
        {
            case "#":
                break;
            case "v":
                positions.push(parseFloat(line[1]), parseFloat(line[2]), parseFloat(line[3]));
                break;
            case "vt":
                texCoords.push(parseFloat(line[1]), parseFloat(line[2]));
                break;
            case "vn":
                normals.push(parseFloat(line[1]), parseFloat(line[2]), parseFloat(line[3]));
                break;
            case "f":
                indices.push(
                    parseInt(faceIndices[0]),
                    parseInt(faceIndices[3]),
                    parseInt(faceIndices[6])
                );
                break;
            default:
                break;
        }
    }

    // now pack all the vertex data back-to-back
    let numVertices = Math.floor(positions.length / 3);
    let vertices = new Array(numVertices * 8);
    let j = 0;
    
    for (let i = 0; i < numVertices; i++)
    {
        // vertex position
        vertices[j++] = positions[3 * i];
        vertices[j++] = positions[3 * i + 1];
        vertices[j++] = positions[3 * i + 2];

        // normal
        vertices[j++] = normals[3 * i];
        vertices[j++] = normals[3 * i + 1];
        vertices[j++] = normals[3 * i + 2];

        // tex coords
        vertices[j++] = texCoords[2 * i];
        vertices[j++] = texCoords[2 * i + 1];
    }

    models.set(pathToName(path), new Mesh(vertices, indices));
}

function onAssetLoaded(onFinishedLoading)
{
    if (models.size + textures.size === numAssets)
    {
        onFinishedLoading();
    }
}

function storeJsonModel(path, data)
{
    let numVertices = Math.floor(data.vertexPositions.length / 3);
    let vertices = new Array(numVertices * 8);

    let j = 0;

    for (let i = 0; i < numVertices; i++)
    {
        // vertex position
        vertices[j++] = data.vertexPositions[3 * i],
        vertices[j++] = data.vertexPositions[3 * i + 1],
        vertices[j++] = data.vertexPositions[3 * i + 2]

        // normal
        vertices[j++] = data.vertexNormals[3 * i],
        vertices[j++] = data.vertexNormals[3 * i + 1],
        vertices[j++] = data.vertexNormals[3 * i + 2]

        // tex coords
        vertices[j++] = data.vertexTextureCoords[2 * i],
        vertices[j++] = data.vertexTextureCoords[2 * i + 1]
    }

    models.set(pathToName(path), new Mesh(vertices, data.indices));
}

function pathToName(path)
{
    let name = path.split('\\').pop().split('/').pop();
    name = name.split('.')[0];
    return name;
}

function getJsonModel(name)
{
    return models.get(name);
}