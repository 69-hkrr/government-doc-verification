'use strict';

const { Contract } = require('fabric-contract-api');

class GovernmentContract extends Contract {
  async initLedger(ctx) {
    console.log('Ledger initialized');
  }

  // ⬇⬇ IMPORTANT: exactly 5 user args after ctx
  async createDocument(ctx, docID, owner, docType, status, ipfsCid) {
    // Use Fabric's transaction timestamp (same on all peers)
    const txTime = ctx.stub.getTxTimestamp();
    const seconds = txTime.seconds.low !== undefined ? txTime.seconds.low : txTime.seconds;
    const millis = seconds * 1000 + Math.floor(txTime.nanos / 1e6);
    const timestamp = new Date(millis).toISOString();

    const document = {
      docID,
      owner,
      docType,
      status,
      ipfsCid,
      timestamp,
    };

    await ctx.stub.putState(docID, Buffer.from(JSON.stringify(document)));
    return JSON.stringify(document);
  }

  async readDocument(ctx, docID) {
    const documentBytes = await ctx.stub.getState(docID);
    if (!documentBytes || documentBytes.length === 0) {
      throw new Error(`Document ${docID} does not exist`);
    }
    return documentBytes.toString();
  }

  async updateDocumentStatus(ctx, docID, newStatus) {
    const documentBytes = await ctx.stub.getState(docID);
    if (!documentBytes || documentBytes.length === 0) {
      throw new Error(`Document ${docID} does not exist`);
    }

    const document = JSON.parse(documentBytes.toString());
    document.status = newStatus;

    const txTime = ctx.stub.getTxTimestamp();
    const seconds = txTime.seconds.low !== undefined ? txTime.seconds.low : txTime.seconds;
    const millis = seconds * 1000 + Math.floor(txTime.nanos / 1e6);
    document.timestamp = new Date(millis).toISOString();

    await ctx.stub.putState(docID, Buffer.from(JSON.stringify(document)));
    return JSON.stringify(document);
  }

  async getAllDocuments(ctx) {
    const iterator = await ctx.stub.getStateByRange("", "");
    const documents = [];

    for await (const result of iterator) {
      if (!result.value || result.value.length === 0) {
        continue;
      }

      try {
        const parsed = JSON.parse(result.value.toString("utf8"));
        documents.push(parsed);
      } catch (err) {
        documents.push({
          docID: result.key,
          raw: result.value.toString(),
        });
      }
    }

    return JSON.stringify(documents);
  }

  async deleteDocument(ctx, docID) {
    await ctx.stub.deleteState(docID);
  }
}

module.exports = GovernmentContract;

