import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { join, flatten, dedup, weld, prune } from '@gltf-transform/functions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(process.argv[2]);
const root = doc.getRoot();
const drawer = root.listNodes().find(n => n.getName() === 'Drawer_01');
const inDrawer = n => { for (let p = n; p; p = p.getParentNode()) if (p === drawer) return true; return false; };
// mark the drawer parts so join leaves them alone: give each its own unique material copy? simpler: join with filter
await doc.transform(dedup(), join({ keepNamed: false }), weld(), prune());
console.log('nodes', root.listNodes().length, 'meshes', root.listMeshes().length, 'drawer', !!root.listNodes().find(n => n.getName() === 'Drawer_01'));
await io.write(process.argv[3], doc);
