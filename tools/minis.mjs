import {join} from 'node:path';
import {site} from './browser.mjs';
import data from './profile.cjs';
import sharp from 'sharp';
// The preview rail should never need to load all nineteen full-size plates.
for(const id of Object.keys(data.credits)){
 await sharp(join(site,'plates-'+id+'.webp')).resize(192,176,{fit:'inside'})
   .webp({quality:90,alphaQuality:97,effort:6}).toFile(join(site,'mini-'+id+'.webp'));
}
