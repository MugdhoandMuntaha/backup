#include<bits/stdc++.h>
using namespace std;
template<typename T>
class Graph{
    public:
    unordered_map<T, vector<pair<T,int>>> adj;
    void addEdge(int u, int v, int w = 1, bool directed = false){
        adj[u].push_back({v,w});
        if(!directed) adj[v].push_back({u,w});
    }
    void printEdgeList(){
        for(auto from: adj){
            cout<<from.first<<" -> {";
            for(auto &to: from.second){
                cout<<"("<<to.first<<","<<to.second<<")";
            }
            cout<<"}"<<endl;
        }
    }
};
int main(){
    Graph<int> g;
    g.addEdge(0,1);
    g.printEdgeList();
}