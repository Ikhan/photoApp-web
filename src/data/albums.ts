export interface Album {
  id: number;
  name: string;
  photoCount: number;
  coverUrl: string;
}

export const albums: Album[] = [
  {
    id: 1,
    name: "Summer 2023",
    photoCount: 142,
    coverUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDONU4spqBDoMMXsW2OFOT0IlgzQ2B80XTXaZ7gwJcliEGNo8NcnQBNhTt8ne3Jks5C0mfbR-FbBzOgjZKyk4fcDAK-7lhFslxc84uLglNQRKgqURu-7bSCiuyXQJrrwj0bS5BxGUcvDZTUT4FoGcXGt_-3wpJac6qqflc2FYMNMmPkCcjg48WJ9RuiqRI47fJm0rFsTAYYfxVetPBXsEhGJzA1t13g3Xn0yKSvZdO--rdB9KUm24J4wmrQ2Rx7EHpImD87pqt2srg",
  },
  {
    id: 2,
    name: "Mountain Trip",
    photoCount: 86,
    coverUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuASY2uC9oz3wCbN9TTmnSEWmvtwBWiMS0Ig02rLavEu_Uf95SUdLHnfHmGzI65QwZh2Ads8dGTy6PMEFv9Y8ocG4eUTajUX0hKqcL_v7oxLmBaK87g-aoTQnEd0T-S0oyFez9pjhl0N5iRavTCpd-s5hLI4VmNs-icKN5AMS3YB1w1eQUOG_4pWbwEweuIYyMj6OLqWm-copUneAAz6od9-kVBZ_fe0i8RZVPdhb0ipSnR24d1XykFtj7nxZ777KSr6z1rQz1QpUhc",
  },
  {
    id: 3,
    name: "Wedding",
    photoCount: 324,
    coverUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAz_7mbKNmsLZaHMnw-MRkQCIrpscb3KKAP__lm_Cl5-b05gDIMHdQ1jqqiVAuQ5tYoTgJRPfGq_VwYAkaJqa4IYLoMvIfmtf8OBoPeG_bNKxqCILlhw2azCFYmubaa1fT-sUKYN3hqqFCsNDacXjDwM3UHIqtHIEeHi3QNNqVSO4mVUPrzw8jnvPhJk-sLDPyNC5pLS3V9CkMuMtgBIr7kxLSxAYTOa9mX5rU5wjBexQgaBcdzkc3R_F4CdNPYxB8Y138nlI-uD-k",
  },
  {
    id: 4,
    name: "Europe Tour",
    photoCount: 215,
    coverUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDRMu8ejeit3AYroHFrwryJ_x1RASfLHySpO_R1MCYwRtLtJul20fFvrqGjYaybZt8vsyhwBD6d-yuNvSHFHupkTnoy6y0cNo8dt5orcz2wz9G3DUdCT-XyE7flzrYBT4asFR9z1WemAYPHVSDPk8DU4rZggeZ52HZsFbRT3BDpt9qhj_YBaQ5IDWcMBbA0K1ETccRq8ypDHuZxEzstV_xtDs6SgNcM57mCtFjTiDdt1zqFU_0CVPEaVcwVfbJBuw_WQV5Rl8HKfPo",
  },
  {
    id: 5,
    name: "Nature Shots",
    photoCount: 54,
    coverUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAs12P9XCLJ5SIzj6ci_Da8_sKQZylP9rCxHUnKvjf5xnU5cecToO3UWLXTpTv9gSWdKvZPwNtoSwDy9ipBykZEoqhPDHEfoBQmAF1vE51rWbkO-14feVwiX0otYTU1AWDyxSNQiYXL3aEx1hPZKihWpU4Sg06LH3mLq02KyfjzISd0JEfEu929YFY0cOpJYbwIWj84RZNGbUqwQMRVdBF4y4_vrT94Y13ZNVhJuccBGI_7txr8pru6nyB-TbQ6grLpr27TlvXWHFE",
  },
  {
    id: 6,
    name: "Family Events",
    photoCount: 192,
    coverUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCg_K-fS10I3WzS8bZr2tdYZzCRFt8PHZns5R6PgqAez3SEcyoZC2Psp9yAisyTLI8SO6suQK5c2pFFfZkZP3ty0C6qO5z0jR0SQ2dh9V9cjKEgjLDIR3CO3g5jKmbPmvSed9mSMbUEmGAgA5Uj9NU19GqRS2-F_7j734jcZtgj5pU0LOc0plG2_7q0zs9ovBXxNgOuCdDEEweuGW2kFFC2Q0mK2865lfiBrm0gG6e9Nk0rmu_cOIYgbLixyT4yZyc3eFvCRIz3FyA",
  },
  {
    id: 7,
    name: "Paris Trip",
    photoCount: 112,
    coverUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuA0B5AcbSsj3hW6dLNBmWxxJimALBEEzqReh5aAOwZsJzPD0BEgWbEnkwWU1Q_-N-zo3H_4sNmhWMXXXTmuRQ6JhrYReKEc90_7Bj_gUOq6I0LTKOOIu7xSc1IgkvW4vdq1eLuU4m_iPjsy7PW2ENM2A_NYGIaI5wxPWoN419r_Db6034X6h3Xc5S3fmPyZkyfIZiJFEdRRAmsLRQ8S1KZwHbiWSj8n8BfVJlPXZbqbFeBxTdN6RWsqWNeSl79u0mfcUT2KhnHwFbM",
  },
  {
    id: 8,
    name: "Italy Roadtrip",
    photoCount: 267,
    coverUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuApk7ty55xLdMmbZAd0fVgZwRySvjZLiIO_ahDMXc5qVGzSKpheDl5UWbgBFSHAFJ25g3eHOxH9-y-qskXAlWlBgJ5Sf5sFFCePHN7GQVkSCkJvHLME5ePeYTPDqV60A2TlHnXB20s66iO0CgU8EQnO8NCys_Is6f00qLk3EyQFBxuOW-_zCh1bfENdtG9ZWHUWVpQEPkeRkuKaJfgI2JIWHM1OMayR6EHCW1gcmRKsLpZ2seD-BUE30-a-CXqfWVJcHkfdeMdXJ6s",
  },
];
