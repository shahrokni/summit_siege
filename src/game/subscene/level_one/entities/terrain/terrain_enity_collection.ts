import { LoadAssetContainerAsync, Mesh, type Scene } from '@babylonjs/core';

import {
  EntityCollection,
  type IEntity,
  type IEntityCollection,
  type TPosition,
  type TRotation,
} from '../../../../scene';
import { printStdWarn } from '../../../../scene/errors';
import { TerrainEntity } from './terrain';

export class TerrainEntityCollection
  extends EntityCollection<IEntity<Array<Mesh>>>
  implements IEntityCollection<IEntity<Array<Mesh>>>
{
  constructor(scene: Scene) {
    super(scene);
  }

  public async init(): Promise<void> {
    if (this.container) return;
    this.container = await LoadAssetContainerAsync('/models/terrain/terrain.glb', this.scene);
  }

  public add(param: { position: TPosition; scale: number; rotation?: TRotation }): string {
    if (this.getCollectionLength() === 1) {
      printStdWarn(
        [
          'src\\game\\subscene\\level_one\\entities\\ground\\terrain_enity_collection.ts',
          'GroundEntityCollection',
          'add',
        ],
        'entity_limit_reached',
      );
      return this.getByIndex({ index: 0 }).getId();
    }
    const rootId = `terrain-${this.getNextId()}`;
    const mesh: Array<Mesh> = [];
    const instance = this.container?.instantiateModelsToScene();

    const meshes = instance?.rootNodes[0]?.getChildMeshes();
    if (!meshes?.length) {
      /* TODO: */
      throw new Error('empty terrain object');
    }

    /*TODO: */
    let cnt = 0;
    for (const m of meshes) {
      m.position.set(param.position.x, param.position.y, param.position.z);
      m.scaling.setAll(param.scale);
      if (param.rotation) {
        m.rotation.x = param.rotation.x;
        m.rotation.y = param.rotation.y;
        m.rotation.z = param.rotation.z;
      }
      if (['Clone of Ground', 'Clone of Pyramid'].includes(m.name)) {
        m.name = `${rootId}-terrain-${cnt}`;
        m.id = `${rootId}-terrain-${cnt}`;
        mesh.push(m as Mesh);
      } else {
        /* No need to be accessed through mesh array */
        m.name = `${rootId}-trivia-${cnt}`;
        m.id = `${rootId}-trivia-${cnt}`;
      }
      cnt += 1;
    }

    const terrain = new TerrainEntity(rootId, mesh);
    this.collection.push(terrain);
    return rootId;
  }
}
