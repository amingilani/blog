{
  description = "amin.gilani.me: Hugo site (PaperMod theme) deployed as a Cloudflare Worker";

  # flake.lock pins the Hugo and Wrangler versions used both locally and by the
  # deploy workflow (.github/workflows/deploy.yml). Bump with `nix flake update`.
  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";

  outputs = { self, nixpkgs }:
    let
      systems = [ "aarch64-darwin" "x86_64-darwin" "x86_64-linux" "aarch64-linux" ];
      forAllSystems = f: nixpkgs.lib.genAttrs systems (system: f nixpkgs.legacyPackages.${system});
    in
    {
      devShells = forAllSystems (pkgs: {
        default = pkgs.mkShell {
          packages = [
            pkgs.hugo # site generator (standard edition is enough: no Sass)
            pkgs.git # theme is a git submodule; also used by enableGitInfo
            pkgs.wrangler # deploys the site as a Cloudflare Worker (wrangler.jsonc)
          ];
          shellHook = ''
            echo "$(hugo version | cut -d' ' -f1-2). Run: hugo server"
          '';
        };
      });

      formatter = forAllSystems (pkgs: pkgs.nixpkgs-fmt);
    };
}
