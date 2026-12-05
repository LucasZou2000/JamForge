export const views = {
  'terrain-shared-crossing': {
    title: 'Hedgerow to chalk', labels: ['Boundary switch', 'Eight-metre blend'], views: ['outbound', 'return', 'bank']
  },
  'surface-world-phase': {
    title: 'Paving across two panels', labels: ['Panel-local UVs', 'Metres in world space'], views: ['join']
  },
  'camera-return-sightline': {
    title: 'Return landmark', labels: ['Rack at bend', 'Rack clear of sightline'], views: ['return', 'outbound']
  },
  'style-toon-bands': {
    title: 'Clay jar silhouette and light', labels: ['Two light bands', 'Five light bands'], views: ['shelf']
  },
  'lighting-signal-bloom': {
    title: 'Lanterns at dusk', labels: ['Direct light only', 'Direct light and bloom'], views: ['approach']
  },
  'render-repeated-posts': {
    title: 'Survey markers', labels: ['Individual meshes', 'One instance batch'], views: ['yard']
  }
};
