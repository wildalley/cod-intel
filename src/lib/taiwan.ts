import { ConverterBuilder } from 'opencc-js/core';
import { configs } from 'opencc-js/preset/cn2t';

// Keep the normalization and segmentation rules of the bundled cn → twp preset.
export const convertTaiwan = ConverterBuilder({
  from: {cn: []}, to: {twp: []}, configs: {s2twp: configs.s2twp!},
})({from: 'cn', to: 'twp'});
