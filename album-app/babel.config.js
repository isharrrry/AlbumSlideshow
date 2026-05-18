module.exports = function (api) {
  const platform = api.caller(function (caller) {
    return caller ? caller.platform : undefined;
  });
  return {
    presets: [['babel-preset-expo', { unstable_transformImportMeta: true }]],
    plugins: platform === 'web' ? [] : ['react-native-reanimated/plugin'],
  };
};
