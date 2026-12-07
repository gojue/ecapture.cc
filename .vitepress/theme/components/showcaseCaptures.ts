export type CaptureId = 'tls' | 'http2' | 'http3' | 'keys'

type Caption = {
  source: string
  title: string
  description: string
  detailAlt: string
}

type Capture = {
  image: string
  width: number
  height: number
  // Coordinates in the original image, shared by the focus box and the magnified view.
  region: { x: number; y: number; width: number; height: number }
  recording?: { clip: string; original: string }
  en: Caption
  zh: Caption
}

export const captures: Record<CaptureId, Capture> = {
  tls: {
    image: '/assets/showcase/tls.webp',
    width: 1050, height: 842,
    region: { x: 3, y: 457, width: 279, height: 43 },
    recording: { clip: '/assets/showcase/tls.mp4', original: '/assets/ecapture_tls_https.gif' },
    en: {
      source: 'Terminal recording · 00:12.22',
      title: 'Read the HTTP/2 response',
      description: 'Below the OpenSSL startup logs, the HEADERS frame shows the response status returned to curl.',
      detailAlt: 'HTTP/2 HEADERS frame with the :status field set to 200',
    },
    zh: {
      source: '终端录屏 · 00:12.22',
      title: '读到 HTTP/2 响应',
      description: 'OpenSSL 模块启动后，终端里出现了发给 curl 的响应。HEADERS 帧里的状态码是 200。',
      detailAlt: 'HTTP/2 HEADERS 帧，:status 字段为 200',
    },
  },
  http2: {
    image: '/assets/gnutls-github-wireshark-1.png',
    width: 2748, height: 1870,
    region: { x: 672, y: 379, width: 755, height: 201 },
    en: {
      source: 'Wireshark · Follow HTTP/2 Stream',
      title: 'Find the Git POST request',
      description: 'Follow the HTTP/2 stream in the GnuTLS capture to see which repository Git requested from github.com.',
      detailAlt: 'POST /gojue/ecapture.git/git-upload-pack on github.com',
    },
    zh: {
      source: 'Wireshark · 跟随 HTTP/2 流',
      title: '找到 Git 的 POST 请求',
      description: '在 GnuTLS 抓包中跟随 HTTP/2 流，请求头里就能读到 Git 访问的主机和仓库路径。',
      detailAlt: 'Git 向 github.com 的 /gojue/ecapture.git/git-upload-pack 发送 POST 请求',
    },
  },
  http3: {
    image: '/assets/ecapture_http3_quic_decrypt.jpg',
    width: 2722, height: 1574,
    region: { x: 123, y: 1089, width: 670, height: 187 },
    en: {
      source: 'Wireshark · HTTP/3 request headers',
      title: 'Read the path in a QUIC packet',
      description: 'Expand the HTTP/3 headers in the selected packet to see the host and path curl requested.',
      detailAlt: 'GET /signin?next=%2F on www.zhihu.com, sent by curl/8.9.1',
    },
    zh: {
      source: 'Wireshark · HTTP/3 请求头',
      title: '从 QUIC 包读出路径',
      description: '展开选中数据包里的 HTTP/3 请求头，就能看到 curl 访问的主机和路径。',
      detailAlt: 'curl/8.9.1 向 www.zhihu.com 的 /signin?next=%2F 发送 GET 请求',
    },
  },
  keys: {
    image: '/assets/showcase/keys.webp',
    width: 1050, height: 842,
    region: { x: 177, y: 749, width: 267, height: 28 },
    recording: { clip: '/assets/showcase/keys.mp4', original: '/assets/ecapture_sshkeylog.gif' },
    en: {
      source: 'Terminal recording · 00:16.63',
      title: 'See the session key saved',
      description: 'The startup log names the output file, ecapture_openssl_key.log. Near the bottom, eCapture confirms that it saved the key.',
      detailAlt: 'Terminal log entry: INF CLIENT_RANDOM save success',
    },
    zh: {
      source: '终端录屏 · 00:16.63',
      title: '看到会话密钥保存成功',
      description: '启动日志给出了输出文件名 ecapture_openssl_key.log，终端下方的日志确认密钥已保存。',
      detailAlt: '终端日志显示 INF CLIENT_RANDOM save success',
    },
  },
}
