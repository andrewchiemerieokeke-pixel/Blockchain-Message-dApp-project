const HelloMessage = artifacts.require("HelloMessage");

module.exports = function (deployer) {
  deployer.deploy(HelloMessage);
};