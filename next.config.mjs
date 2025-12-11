/** @type {import('next').NextConfig} */
const nextConfig = {
    // Speed-focused flags: keep minimal/no extra dev work
    reactStrictMode: false, // disable double-rendering in dev for faster HMR
    productionBrowserSourceMaps: false, // avoid large source maps in production
    compress: true, // enable gzip compression for assets
    experimental:{
        // remove unsupported experimental keys to avoid HMR/Turbopack panics
        serverActions: {
            bodySizeLimit: '10mb' // or '20mb', '50mb' depending on your need
          }
    },
    images: {
        domains: ["puucwdrihbbmlsjavmdh.supabase.co"], // add your Supabase bucket domain here
      }
    ,
    async headers(){
        return [
            {
                source:"/embed",
                headers:[
                    {
                        key:"Content-Security-Policy",
                        value:"frame-src 'self' https://waitlist-vechicle.created.app/"
                    }
                ]
            }
        ]
    }
};


  

export default nextConfig;
