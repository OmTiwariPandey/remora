import withPWA from "next-pwa";

/** @type {import('next').NextConfig} */
const baseConfig = {
  experimental: {
    serverActions: {
      allowedOrigins: ["*"]
    }
  },
  webpack: (config) => {
    // Avoid bundling native node onnxruntime in web builds
    config.resolve = config.resolve || {};
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      'onnxruntime-node': false,
      'onnxruntime-node/bin/napi-v3/darwin/arm64/onnxruntime_binding.node': false,
      'onnxruntime-node/bin': false,
      'onnxruntime-binding': false,
      fs: false,
      path: false,
    };
    // Prefer browser conditions for packages exposing both node and browser builds
    config.resolve.conditionNames = [
      'browser',
      ...(config.resolve.conditionNames || []),
    ];
    // Externals: completely skip native onnxruntime in any bundle
    const originalExternals = config.externals || [];
    config.externals = [
      ...originalExternals,
      (/** @type {{ request?: string }} */ { request }, cb) => {
        if (request && request.includes('onnxruntime-node')) {
          return cb(null, 'commonjs ' + request);
        }
        cb();
      },
    ];
    return config;
  }
};

const pwa = withPWA({
  dest: "public",
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === "development",
});

export default pwa(baseConfig);

