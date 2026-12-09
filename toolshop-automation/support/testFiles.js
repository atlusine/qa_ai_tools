const path = require("path");

const attachmentsDir = path.resolve(__dirname, "../test-data/attachments");

export const attachments = {
  emptyTxt: path.join(attachmentsDir, "empty.txt"),
  notEmptyTxt: path.join(attachmentsDir, "not-empty.txt"),
  notTxt: path.join(attachmentsDir, "not-a-text-file.pdf"),
};
