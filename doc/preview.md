album-app>目录下

生成apk

### 方法一：EAS Build（推荐，官方支持） 1. 安装 EAS CLI 并登录
```
npm install -g eas-cli
eas login
2. 配置 eas.json
3. 构建 APK
```
eas build --platform android --profile preview
```
构建在 Expo 云端服务器执行，完成后会生成下载链接。



web预览
npx expo start --web --clear