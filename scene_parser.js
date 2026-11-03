class Scene
{
    static gl;
    
    root;
    lighting;
    materials;
    defaultMaterial;
    skybox;

    destroy()
    {
        this.root.destroy(Scene.gl);
    }
}

function parseScene(data, gl, onFinishedLoading)
{
    scene = new Scene();
    Scene.gl = gl;
    parseSceneEnvironment(data.environment, onFinishedLoading);
    parseSceneMaterials(data.materials);
    parseSceneObjects(data.root, gl);
}

function parseSceneEnvironment(data, onFinishedLoading)
{
    // skybox
    scene.skybox = new Cubemap(data["skybox"], Scene.gl, onFinishedLoading);

    // lighting
    scene.lighting = new SceneLighting();
    let lightData = data["lights"][0];
    let light = new Light()
        .setPosition(lightData.position)
        .setAmbientIntensity(lightData.ambient)
        .setDiffuseIntensity(lightData.diffuse)
        .setSpecularIntensity(lightData.specular);
    scene.lighting.setLight(light);
}

function parseSceneMaterials(data)
{
    scene.materials = new Map();
    scene.defaultMaterial = new Material();
    
    for (let matName in data)
    {
        let matData = data[matName];
        let mat = new Material();
        
        if ("isUnlit" in matData)
            mat.setIsUnlit(matData["isUnlit"]);

        if ("color" in matData)
            mat.setColor(matData["color"]);
        // else texture

        if ("ambient" in matData)
            mat.setAmbientCoeff(matData["ambient"]);

        if ("diffuse" in matData)
            mat.setDiffuseCoeff(matData["diffuse"]);

        if ("specular" in matData)
            mat.setSpecularCoeff(matData["specular"]);

        if ("shininess" in matData)
            mat.setShininess(matData["shininess"]);
        
        if ("reflectivity" in matData)
            mat.setReflectivity(matData["reflectivity"]);

        if ("texture" in matData)
            mat.setTexture(textures.get(matData["texture"]));
        
        scene.materials.set(matName, mat);
    }
}

function parseSceneObjects(data, gl)
{
    scene.root = parseSceneObject(data, gl);
}

function parseSceneObject(data, gl, parent = null)
{
    let shape = parseSceneObjectShape(data["shape"], data["shapeParams"]);
    let trs = parseSceneObjectTrs(data);
    let mat = parseSceneObjectMaterial(data);
    let behavior = parseSceneObjectBehavior(data);
    
    let obj;
    if (parent === null)
        obj = new RenderObject(shape, trs, mat).setBehavior(behavior);
    else
        obj = new RenderObject(shape, trs, mat, parent).setBehavior(behavior);

    if ("children" in data)
    {
        for (let child in data["children"])
        {
            parseSceneObject(data["children"][child], gl, obj);
        }
    }

    return obj;
}

function parseSceneObjectShape(name, params)
{
    switch (name)
    {
        case "cube":
            return new ShapeCube(tryGetProperty(params, "size", 1));
        case "sphere":
            return new ShapeSphere(
                tryGetProperty(params, "radius", 1),
                tryGetProperty(params, "sectors", 20),
                tryGetProperty(params, "stacks", 20)
            );
        case "cylinder":
            return new ShapeCylinder(
                tryGetProperty(params, "base", 1),
                tryGetProperty(params, "top", 1),
                tryGetProperty(params, "height", 1),
                tryGetProperty(params, "sectors", 20),
                tryGetProperty(params, "stacks", 2)
            );
        default:
            return new ShapeJsonModel(name);
    }
}

function parseSceneObjectTrs(data)
{
    let translate = tryGetProperty(data, "translate", [0.0, 0.0, 0.0]);
    let rotate = tryGetProperty(data, "rotate", [0.0, 0.0, 0.0]);
    let scale = tryGetProperty(data, "scale", [1.0, 1.0, 1.0]);
    return makeTrs(translate, rotate, scale);
}

function parseSceneObjectMaterial(data)
{
    let mat = scene.defaultMaterial;
    if ("material" in data)
    {
        mat = scene.materials.get(data["material"]);
    }
    return mat;
}

function parseSceneObjectBehavior(data)
{
    let body = "return trs";
    if ("behavior" in data)
    {
        body = data["behavior"];
    }
    return new Function("trs,time,dt", body);
}

function tryGetProperty(obj, property, defaultValue)
{
    if (obj && property in obj)
    {
        return obj[property];
    }
    else
    {
        return defaultValue;
    }
}