function defineScene(gl)
{
    RenderObject.gl = gl;

    let root = new RenderObject(
        new ShapeCube(1),
        makeTrs([0, -0.5, 0], [0, -Math.PI / 4, 0], [0.5, 0.5, 0.5]),
        new Material().setColor([1.0, 0.0, 0.0])
    );
    let henry = new RenderObject(
        new ShapeCube(0.5),
        makeTrs([0, 0, 0.75], [0, 0, 0], [1, 1, 1]),
        new Material().setColor([0.0, 1.0, 0.0]),
        root
    );
    let jerry = new RenderObject(
        new ShapeCube(0.5),
        makeTrs([0.75, 0, 0], [0, 0, 0], [1, 1, 1]),
        new Material().setColor([0.0, 0.0, 1.0]),
        root
    );
    let michael = new RenderObject(
        new ShapeCube(0.5),
        makeTrs([0, 0.75, 0], [0, 0, 0], [1, 1, 1]),
        new Material().setColor([1.0, 1.0, 0.0]),
        root
    );
    let johnny = new RenderObject(
        new ShapeSphere(0.5, 20, 20),
        makeTrs([0, 1, 0], [0, 0, 0], [1, 1, 1]),
        new Material().setColor([0.25, 0.25, 0.25]),
        michael
    );
    let joseph = new RenderObject(
        new ShapeCylinder(1, 0, 1, 20, 2),
        makeTrs([0, 0.5, 0], [-Math.PI / 2, 0, 0], [0.5, 0.5, 0.5]),
        new Material().setColor([0.75, 0.75, 0.75]),
        johnny
    );
    let frank = new RenderObject(
        new ShapeCube(10),
        makeTrs([0, -1, 0], [0, 0, 0], [1, 0.01, 1]),
        new Material().setColor([0.5, 0.8, 0.1]).setSpecularCoeff([0.1, 0.1, 0.1]).setDiffuseCoeff([0.5, 0.5, 0.5]),
        root
    );
    let clark = new RenderObject(
        new ShapeCylinder(1, 1, 2, 20, 5),
        makeTrs([2, 0, -4], [Math.PI / 2, 0, 0], [1, 1, 1]),
        new Material().setColor([0.8, 0.5, 0.1]),
        root
    )
    let mimsy = new RenderObject(
        new ShapeSphere(1, 20, 20),
        makeTrs([-2.5, 0, 1.5], [0, 0, 0], [0.5, 0.5, 0.5]),
        new Material().setColor([0.15, 0.15, 0.15]),
        root
    );
    let currentBuddy = mimsy;
    for (let i = 0; i < 12; i++)
    {
        currentBuddy = new RenderObject(
            new ShapeSphere(1, 20, 20),
            makeTrs([0, 1, -1.5], [0, Math.PI / 4, 0], [0.9, 0.9, 0.9]),
            new Material().setColor([0.15 + i * 0.05, 0.15 + i * 0.05, 0.15 + i * 0.05]),
            currentBuddy
        );
    }
    let trent = new RenderObject(
        new ShapeJsonModel("teapot"),
        makeTrs([-0.5, 0.0, 3.0], [0.0, Math.PI / 2.5, 0.0], [0.05, 0.05, 0.05]),
        new Material().setColor([1.0, 0.7, 0.7]),
        root
    );

    return root;
}