'use strict';

const {workerData} = require('node:worker_threads');

module.exports = task => ({
  task,
  params: workerData[1].params,
  workerId: process.__tinypool_state__.workerId,
});
